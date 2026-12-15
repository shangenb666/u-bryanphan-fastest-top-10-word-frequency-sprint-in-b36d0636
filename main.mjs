// The brief names main.mjs; make.fun's Node runtime runs main.ts.
// The implementation lives in main.ts (plain JavaScript, no types to
// strip) and this shim keeps `node main.mjs` working for the sample
// check in the brief, which pipes the sample through stdin/stdout.
import './main.ts';
