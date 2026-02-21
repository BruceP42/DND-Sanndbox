export function printSummary(domain, counts) {
  const { errors, warnings } = counts;

  console.log(`\n[${domain}] Verification complete`);
  console.log(`[${domain}] Errors: ${errors}`);
  console.log(`[${domain}] Warnings: ${warnings}`);

  if (errors > 0) {
    console.log(`[${domain}] ❌ FAILED`);
  } else {
    console.log(`[${domain}] ✅ PASSED`);
  }
}