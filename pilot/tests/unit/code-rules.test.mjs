/**
 * @file Guards the shape of the code: small files, short lines, documentation and English.
 *
 * If one of these tests fails, split or document the code. Do not raise the limits.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ownFiles } from './files.mjs';

const MAX_LINES = 300;
const MAX_LINE_LENGTH = 120;
/** C# has long signatures; the owner's other .NET projects have longer lines too. */
const MAX_LINE_LENGTH_CSHARP = 140;
const CODE = ['.js', '.mjs', '.py', '.sh', '.css'];
const SERVER_CODE = ['.cs', '.ts', '.css', '.html', '.csproj'];

const code = [...ownFiles(CODE), ...ownFiles(CODE, 'research')];
const scripts = code.filter(({ name }) => /\.m?js$/.test(name));
const python = code.filter(({ name }) => name.endsWith('.py'));

/** The API and its admin. The C# compiler also refuses undocumented code; see backend/Directory.Build.props. */
const server = [...ownFiles(SERVER_CODE, 'backend'), ...ownFiles(SERVER_CODE, 'admin')];
const typescript = server.filter(({ name }) => name.endsWith('.ts'));

/** Fails with a readable list if there are any problems. */
const assertNone = (problems, message) =>
  assert.equal(problems.length, 0, `${message}\n  ${problems.join('\n  ')}`);

/**
 * Collects the comments in a script. Comment signs inside strings are ignored.
 *
 * @param {string} text - the script
 * @returns {string} the comments
 */
function commentsIn(text) {
  const comments = [];
  const pattern =
    /\/\*[\s\S]*?\*\/|(?<![:'"\\])\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g;
  for (const [match] of text.matchAll(pattern)) if (match.startsWith('/')) comments.push(match);
  return comments.join('\n');
}

test('the guard sees the whole code base', () => {
  assert.ok(scripts.length > 80, `only ${scripts.length} scripts found`);
  assert.ok(python.length > 10, `only ${python.length} Python files found`);
  assert.ok(server.length > 80, `only ${server.length} files of the API and the admin found`);
});

test(`no file is longer than ${MAX_LINES} lines`, () => {
  const files = [...code, ...server, ...ownFiles(['.html', '.md'])];
  const long = files.filter(({ lines }) => lines.length > MAX_LINES);
  assertNone(
    long.map(({ name, lines }) => `${name}: ${lines.length} lines`),
    'Split these files:',
  );
});

test(`no line is longer than ${MAX_LINE_LENGTH} characters, or ${MAX_LINE_LENGTH_CSHARP} in C#`, () => {
  // without this rule, a file could stay under the line limit by joining lines
  const long = [...code, ...server].flatMap(({ name, lines }) =>
    lines.flatMap((line, i) =>
      line.length > (name.endsWith('.cs') ? MAX_LINE_LENGTH_CSHARP : MAX_LINE_LENGTH)
        ? [`${name}:${i + 1}: ${line.length} characters`]
        : [],
    ),
  );
  assertNone(long, 'Break these lines:');
});

test('every file starts by saying what it is for', () => {
  const missing = [
    ...scripts.filter(({ text }) => !/^\/\*\*\n \* @file \S.{8,}/.test(text)),
    ...python.filter(
      ({ text, name }) => !name.endsWith('__init__.py') && !/^(#!.*\n)?"""\S.{15,}/.test(text),
    ),
    ...[...code, ...server].filter(({ name, text }) => name.endsWith('.css') && !text.startsWith('/* ')),
    ...typescript.filter(({ text }) => !/^\/\*\*(\n \*)? @file \S.{8,}/.test(text)),
  ];
  assertNone(
    missing.map(({ name }) => name),
    'Describe these files at the top:',
  );
});

test('every top-level name in the model is documented', () => {
  const missing = scripts
    .filter(({ name }) => name.startsWith('pilot/src/') || name.startsWith('pilot/tools/'))
    .flatMap(({ name, lines }) =>
      lines.flatMap((line, i) => {
        const declared = line.match(/^(?:export )?(?:async )?(?:function\*?|const|let|class) (\w+)/);
        return declared && !lines[i - 1]?.endsWith('*/') ? [`${name}:${i + 1}: ${declared[1]}`] : [];
      }),
    );
  assertNone(missing, 'Write a comment above these:');
});

test('everything exported from the admin is documented', () => {
  const missing = typescript.flatMap(({ name, lines }) =>
    lines.flatMap((line, i) => {
      if (!line.startsWith('export ')) return [];
      // a decorator may stand between the comment and the class
      let above = i - 1;
      while (above > 0 && !lines[above].endsWith('*/') && /^(\s|@|\}|\))/.test(lines[above])) above--;
      return lines[above]?.endsWith('*/') ? [] : [`${name}:${i + 1}`];
    }),
  );
  assertNone(missing, 'Write a comment above these:');
});

test('parameters in the documentation match the function', () => {
  const pattern = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\n(?:export )?(?:async )?function (\w+)\(([^)]*)\)/g;
  const wrong = scripts.flatMap(({ name, text }) =>
    [...text.matchAll(pattern)].flatMap(([, comment, functionName, parameters]) => {
      if (/[{[]/.test(parameters)) return [];
      const documented = [...comment.matchAll(/@param \{[^\n]*\} \[?(\w+)/g)].map((match) => match[1]);
      const actual = parameters
        .split(',')
        .map((parameter) => parameter.split('=')[0].trim())
        .filter(Boolean);
      return documented.join() === actual.join() ? [] : [`${name}: ${functionName}(${actual.join(', ')})`];
    }),
  );
  assertNone(wrong, 'Update the documentation of these:');
});

test('names and comments are in English', () => {
  // place names and people may appear in comments; text for the visitor is Norwegian, and lives in strings
  const words =
    /\b(og|ikke|som|eller|med|fra|til|hus|huset|vindu|vegg|tak|taket|naar|når|bredde|høyde|hoyde|farge)\b/gi;
  const problems = [...scripts, ...typescript, ...server.filter(({ name }) => name.endsWith('.cs'))]
    .filter(({ name }) => !name.includes('/tests/'))
    .flatMap(({ name, text }) => {
      const quoted = commentsIn(text).replace(/"[^"]*"|`[^`]*`/g, ' ');
      const names = [...text.matchAll(/\b(?:const|let|function|class) ([\wæøåÆØÅ]+)/g)].map(
        (match) => match[1],
      );
      const foreign = names.filter((name) => /[æøå]/i.test(name) || name.match(words)?.[0] === name);
      const found = [...foreign, ...(quoted.match(words) ?? [])];
      return found.length ? [`${name}: ${[...new Set(found)].join(', ')}`] : [];
    });
  assertNone(problems, 'Translate these:');
});

test('no hand-drawn house finishes the builder that it shares with its neighbours', () => {
  // `finish` empties the builder, and then all other houses within 260 metres are gone
  const drawn = scripts.filter(({ text }) => /from '[./a-z-]*drawn-house\.js'/.test(text));
  assert.ok(drawn.length > 10, `only ${drawn.length} files with hand-drawn houses found`);
  const emptied = drawn.filter(({ text }) => /\bbuild\.finish\(\)/.test(text));
  assertNone(
    emptied.map(({ name }) => name),
    'Take away `build.finish()` in:',
  );
});
