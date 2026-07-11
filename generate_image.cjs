const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const width = 800;
const height = 1000;
const canvas = createCanvas(width, height);
const ctx = canvas.getContext('2d');

// Fill background
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, width, height);

// Set text style
ctx.fillStyle = '#000000';
ctx.font = '24px "Times New Roman", serif';
ctx.textBaseline = 'top';

const text = `MASTER SERVICES AGREEMENT

This Agreement is made between Alpha Corp ("Client") and
Omega Services Ltd ("Provider").

1. SERVICES PROVIDED
Provider agrees to deliver software engineering services.
Client reserves the unilateral right to reject any deliverables
for any reason, without compensation (High Risk).

2. INDEMNIFICATION
Provider shall indemnify and hold harmless the Client from
any claims arising from Provider's negligence.

3. PAYMENT TERMS
Client shall pay invoices within 15 days of receipt (Low Risk).

4. TERMINATION
Either party may terminate this agreement upon 30 days
written notice to the other party (Medium Risk).

5. INTELLECTUAL PROPERTY
All Intellectual Property created by Provider under this
Agreement shall belong to the Client upon full payment.

6. FORCE MAJEURE
Neither party is liable for failure to perform due to acts of God
or unforeseeable circumstances outside their control.

7. GOVERNING LAW
This agreement is governed by the laws of New York.`;

// Draw text (rudimentary word wrap/newlines)
const lines = text.split('\n');
let y = 50;
for (const line of lines) {
  ctx.fillText(line, 50, y);
  y += 35;
}

const outPath = path.join(require('os').homedir(), 'Desktop', 'company_agreement.png');
const out = fs.createWriteStream(outPath);
const stream = canvas.createPNGStream();
stream.pipe(out);

out.on('finish', () => console.log('Image created successfully at', outPath));
