const state = {
  username: "",
  profile: null,
  repos: [],
  receipt: null,
  isLoading: false
};

export function getState() {
  return state;
}

export function setState(patch) {
  Object.assign(state, patch);
}
