import fs from 'fs';

async function run() {
  const files = [
    { name: 'LOW RISK NDA', path: './test_low_risk.txt' },
    { name: 'MEDIUM RISK CONSULTING', path: './test_medium_risk.txt' },
    { name: 'HIGH RISK LEASE', path: './test_high_risk.txt' }
  ];

  let success = true;
  for (const file of files) {
    console.log(`\nScanning ${file.name} via local server...`);
    const text = fs.readFileSync(file.path, 'utf8');
    try {
      const res = await fetch('http://localhost:3000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentText: text, documentType: file.name })
      });
      console.log(`Result Status: ${res.status}`);
      if (res.status === 200) {
        const json = await res.json();
        console.log(`Detected Title: ${json.documentSummary?.documentType}`);
        console.log(`Overall Risk Rating: ${json.documentSummary?.overallRiskRating}`);
        console.log(`Risky Clauses isolated: ${json.riskyClauses?.length}`);
        if (json.riskyClauses) {
          for (const clause of json.riskyClauses) {
            console.log(`  - ${clause.clauseTitle} (${clause.riskLevel})`);
          }
        }
      } else {
        const text = await res.text();
        console.log(`Error Response: ${text}`);
        success = false;
      }
    } catch (e) {
      console.log(`Fetch error: ${e.message}`);
      success = false;
    }
    // Add a 5-second delay to avoid rate limiting
    console.log("Waiting 5 seconds before next request...");
    await new Promise(r => setTimeout(r, 5000));
  }
  
  if (success) {
    console.log('\n✅ SANITY VERIFICATION DONE: All three documents processed correctly!');
  } else {
    console.log('\n❌ SANITY VERIFICATION FAILED: Some documents failed processing.');
  }
}

run();

