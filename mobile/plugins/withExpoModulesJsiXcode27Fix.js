const { withPodfile } = require("expo/config-plugins");

const MARKER = "# [SDK 59 / Xcode 27.1] ExpoModulesJSI nested xcodebuild workaround";

const PATCH = [
  `    ${MARKER}`,
  "    installer.pods_project.targets.each do |target|",
  "      next unless target.name == 'ExpoModulesJSI'",
  "      target.shell_script_build_phases.each do |phase|",
  "        next unless phase.name&.include?('Build ExpoModulesJSI xcframework')",
  "        phase.shell_script = <<~'SH'",
  '          LOG_FILE="$(mktemp)"',
  "          trap 'rm -f \"$LOG_FILE\"' EXIT",
  '          if ! "${PODS_TARGET_SRCROOT}/scripts/build-xcframework.sh" >"$LOG_FILE" 2>&1; then',
  '            cat "$LOG_FILE"',
  "            exit 1",
  "          fi",
  "          grep -v '^error: the following command failed with exit code 0' \"$LOG_FILE\" || true",
  "        SH",
  "      end",
  "    end",
  "",
].join("\n");

module.exports = function withExpoModulesJsiXcode27Fix(config) {
  return withPodfile(config, (mod) => {
    if (!mod.modResults.contents.includes(MARKER)) {
      mod.modResults.contents = mod.modResults.contents.replace(
        /(post_install do \|installer\|\n)/,
        `$1${PATCH}`
      );
    }
    return mod;
  });
};
