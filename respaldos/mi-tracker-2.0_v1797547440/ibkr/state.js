// Guarda en fila: cada cambio se aplica sobre el último estado guardado.
// Con `read`, la base es lo que hay guardado ahora (puede haber cambiado en otro dispositivo).
export function createSaver({ get, set, write, read }) {
  let queue = Promise.resolve();
  return patch => {
    const run = queue.then(async () => {
      let next;
      try {
        const current = read ? await read() : get();
        next = { ...current, ...(typeof patch === 'function' ? patch(current) : patch) };
        await write(next);
      } catch { return false; }
      set(next);
      return true;
    });
    queue = run.catch(() => {});
    return run;
  };
}

// Planes pedidos para un monto: si el monto cambia, la respuesta en camino se descarta.
export function createProposalSession(generate, onChange, clock = () => Date.now()) {
  const state = { amount: '', description: '', busy: false, plans: null, amountMxn: null, error: null, failure: null };
  let version = 0;
  const reset = () => Object.assign(state, { plans: null, error: null, failure: null });
  return {
    state,
    setAmount(value) {
      if (value === state.amount) return;
      state.amount = value; version++; reset(); onChange();
    },
    clear() { version++; reset(); onChange(); },
    setDescription(value) {
      if (value === state.description) return;
      state.description = value; version++; reset(); onChange();
    },
    async run() {
      if (state.busy) return;
      reset();
      const amountMxn = Number(state.amount);
      if (!(amountMxn > 0 && Number.isFinite(amountMxn))) { state.error = 'No hay efectivo disponible en IBKR para armar una estrategia.'; onChange(); return; }
      const mine = version;
      const description = state.description.trim();
      state.busy = true; onChange();
      try {
        const result = await generate(amountMxn, description);
        if (mine === version) {
          if (result.ok) { const at = clock(); Object.assign(state, { amountMxn, plans: result.plans.map(p => ({ ...p, key: `${at}-${p.id}`, amountMxn, description })) }); }
          else state.error = `La propuesta no pasó las comprobaciones: ${result.errors.join(' ')}`;
        }
      } catch (e) { if (mine === version) state.failure = e; }
      state.busy = false; onChange();
    },
  };
}

// Un panel que se llena al tocar: solo llega la respuesta de la última petición.
export function createPanel(onChange) {
  const state = { busy: false, data: null, error: null };
  let turn = 0;
  return {
    state,
    async run(load) {
      const mine = ++turn;
      Object.assign(state, { busy: true, data: null, error: null });
      onChange();
      let data = null, error = null;
      try { data = await load(); } catch (e) { error = e?.code ?? 'upstream_error'; }
      if (mine !== turn) return;
      Object.assign(state, { busy: false, data, error });
      onChange();
    },
  };
}

export function singleFlight(task) {
  let pending = null;
  return () => pending ??= task().finally(() => { pending = null; });
}
