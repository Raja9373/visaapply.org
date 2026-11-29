/**
 * CLI runner for Phase 9.31.5 Embassy & Consulate Placeholder / Official-Link Audit.
 * Usage: npx tsx scripts/auditEmbassyData.ts
 */
import { pathToFileURL } from 'node:url';
import { auditAllEmbassyDatasets } from '../src/utils/embassyAudit';

export function runEmbassyAuditCli(): number {
  const result = auditAllEmbassyDatasets();

  console.log('===============================================================');
  console.log('PHASE 9.31.5 EMBASSY & CONSULATE ACCURACY AUDIT');
  console.log(`- Embassy Objects Checked : ${result.totalObjectsChecked}`);
  console.log(`- Mission Offices Checked : ${result.totalMissionsChecked}`);
  console.log(`- Errors / Warnings       : ${result.errorCount} / ${result.warningCount}`);

  if (result.issues.length > 0) {
    console.log('\nFindings:');
    for (const issue of result.issues) {
      console.log(
        `  [${issue.severity}] (${issue.code}) ${issue.path}.${issue.field}: ${issue.message}${
          issue.value ? ` | value="${issue.value}"` : ''
        }`
      );
    }
  }

  if (result.passed) {
    console.log('\n✅ EMBASSY AUDIT PASSED: Zero hardcoded placeholders and 100% official-link or verify-notice compliance.');
    console.log('===============================================================');
    return 0;
  }

  console.error('\n❌ EMBASSY AUDIT FAILED');
  console.error('===============================================================');
  return 1;
}

const isDirectEntry =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectEntry) {
  process.exit(runEmbassyAuditCli());
}
