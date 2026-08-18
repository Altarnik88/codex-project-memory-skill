export function handleGraphifyCommand(context) {
  context.stderr.write('project-memory: Graphify support is not available in this build\n');
  return 4;
}
