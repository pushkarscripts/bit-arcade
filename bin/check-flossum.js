#!/usr/bin/env node
try {
  const flossum = (await import('flossum')).default;
  if (!flossum) throw new Error('flossum imported but default export is falsy');
  console.log('✅ flossum imported successfully. Available methods:', Object.keys(flossum).join(', '));
  process.exit(0);
} catch (err) {
  console.error('❌ Could not import flossum. Fix by running:');
  console.error('   npm install flossum    # or');
  console.error('   npm link flossum');
  console.error('');
  console.error('Error details:', err.message);
  process.exit(2);
}
