const state = {
  isLoading: false,
  lastReceipt: null
};

export function getState() {
  return state;
}

export function setLoading(loading) {
  state.isLoading = Boolean(loading);
}

export function setLastReceipt(receipt) {
  state.lastReceipt = receipt;
}
