const fs = require('fs');
const path = require('path');

const buildGradlePath = path.join(
  __dirname,
  'node_modules',
  'react-native-live-audio-stream',
  'android',
  'build.gradle'
);

if (fs.existsSync(buildGradlePath)) {
  let content = fs.readFileSync(buildGradlePath, 'utf8');

  // Add namespace if missing (required by AGP 8+)
  if (!content.includes('namespace')) {
    content = content.replace(
      /android\s*\{/,
      'android {\n    namespace "com.imxiqi.rnliveaudiostream"'
    );
  }

  // Update SDK versions
  content = content.replace(
    /def DEFAULT_COMPILE_SDK_VERSION = \d+/,
    'def DEFAULT_COMPILE_SDK_VERSION = 34'
  );
  content = content.replace(
    /def DEFAULT_BUILD_TOOLS_VERSION = "[^"]+"/,
    'def DEFAULT_BUILD_TOOLS_VERSION = "34.0.0"'
  );
  content = content.replace(
    /def DEFAULT_MIN_SDK_VERSION\s*= \d+/,
    'def DEFAULT_MIN_SDK_VERSION     = 24'
  );
  content = content.replace(
    /def DEFAULT_TARGET_SDK_VERSION\s*= \d+/,
    'def DEFAULT_TARGET_SDK_VERSION  = 34'
  );

  fs.writeFileSync(buildGradlePath, content);
  console.log('Patched react-native-live-audio-stream build.gradle');
}
