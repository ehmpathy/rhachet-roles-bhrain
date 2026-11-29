import { asInstinctsFilesShown } from './asInstinctsFilesShown';

describe('asInstinctsFilesShown', () => {
  test('files read relative to the repo, in name order, whatever the walk order', () => {
    expect(
      asInstinctsFilesShown({
        repoRoot: '/repo',
        files: [
          '/repo/.agent/repo=b/role=y/instincts.yml',
          '/repo/.agent/repo=a/role=x/instincts.yml',
        ],
      }),
    ).toEqual([
      '.agent/repo=a/role=x/instincts.yml',
      '.agent/repo=b/role=y/instincts.yml',
    ]);
  });

  test('no files is no files', () => {
    expect(asInstinctsFilesShown({ repoRoot: '/repo', files: [] })).toEqual([]);
  });
});
