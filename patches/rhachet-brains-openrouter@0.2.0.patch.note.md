# local patch: rhachet-brains-openrouter@0.2.0

- who: ulad kasach
- when: 2026-12-30
- why: waive the speed promise while no host of a fresh release is measured, so its slug does not refuse every host
- upstream: https://github.com/ehmpathy/rhachet-brains-openrouter/issues/22
- patch: patches/rhachet-brains-openrouter@0.2.0.patch

retire this patch once the upstream fix ships: first drop its patchedDependencies
entry and delete both this note and the patch, then upgrade past it. a patch that
no longer fits the new version aborts the install, so the drop must come first.
