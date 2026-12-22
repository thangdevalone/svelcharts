export class S { list = $state.raw([]); size = $state.raw(0); n = $derived(this.list.length); add() { this.list = [...this.list, 1]; return ''; } }
