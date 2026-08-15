export function handleMigrationCommand(context) {
  context.stderr.write('project-memory: migration support is not available in this build\n');
  return 3;
}
