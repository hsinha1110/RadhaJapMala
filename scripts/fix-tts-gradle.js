const fs = require('fs');
const path = require('path');

const gradlePath = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-tts',
  'android',
  'build.gradle',
);

if (fs.existsSync(gradlePath)) {
  let content = fs.readFileSync(gradlePath, 'utf8');

  // Remove old buildscript block referencing legacy com.android.tools.build:gradle:1.3.1
  content = content.replace(
    /buildscript\s*\{[\s\S]*?com\.android\.tools\.build:gradle:[\s\S]*?\n\}\s*\r?\n?/m,
    '',
  );

  // Remove jcenter() calls
  content = content.replace(/^\s*jcenter\s*\(\s*\)\s*\r?\n/gm, '');

  // Ensure repositories block uses google() and mavenCentral()
  if (/repositories\s*\{/.test(content)) {
    content = content.replace(
      /repositories\s*\{[^}]*\}/m,
      `repositories {\n        mavenLocal()\n        google()\n        mavenCentral()\n    }`,
    );
  }

  fs.writeFileSync(gradlePath, content, 'utf8');
  console.log('[fix-tts-gradle] Patched react-native-tts build.gradle cleanly');
} else {
  console.log('[fix-tts-gradle] File not found:', gradlePath);
}