window.createMutationUiState = function createMutationUiState(options) {
  const root = (options && options.root) || document;
  let locked = false;

  function setDisabled(value) {
    const elements = root.querySelectorAll("[data-mutation-lock]");
    elements.forEach((element) => {
      element.disabled = value;
    });
  }

  function lock() {
    locked = true;
    setDisabled(true);
  }

  function unlock() {
    locked = false;
    setDisabled(false);
  }

  function wrap(promise) {
    lock();
    return promise.finally(unlock);
  }

  return {
    lock,
    unlock,
    wrap,
    isLocked: () => locked
  };
};
