# Phase 3 — Workflow parity / Paridad funcional

Read-only references: AgencyFlow_Lead_Management_v0.3.json and the portfolio workflow.sanitized.json. Compared parameters for Validate and Normalize, Prepare Lead, Hash Payload, Resolve Existing Lead, Respond Created and Respond Storage Error. The technical and portfolio test reports describe the original system. The tests here cover the local engine only.

| Reference                       | Local contract                                                                                               | Evidence                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Validate and Normalize, D08–D09 | Seven string limits after whitespace folding, UTF-16 lengths, original regex, key syntax, accumulated errors | validation.test.ts                                           |
| Prepare Lead                    | Budget tiers and three flags, thresholds 40 and 70                                                           | scoring.test.ts, 24 combinations plus boundaries             |
| portfolio_demo_inputs.json      | Three 100/high, one 50/medium and one 20/low                                                                 | portfolio.test.ts, public synthetic subset in portfolio.json |
| Hash Payload, D20               | Eight fields in fixed order, SHA-256 lowercase hex, service retains case                                     | scoring.test.ts and simulation.test.ts                       |
| D01, D03, D11                   | 201, different services, ISO timestamps and UUID v4 format                                                   | simulation.test.ts                                           |
| D02, D04, D07                   | 409 duplicate on normalized email and lowercased service, absent keys do not replay                          | simulation.test.ts                                           |
| D05, D06, D19                   | Key first, first valid match, 200 original lead or 409 conflict, distinct request IDs                        | simulation.test.ts                                           |
| D12, D13                        | Null distinct from zero, formula-like strings remain literal in memory                                       | simulation.test.ts                                           |
| D17, D18                        | Simulated rejected reads and writes, no retry, safe 500                                                      | simulation.test.ts                                           |
| Session                         | Detached snapshots and inputs, reset, unchanged rows on rejection                                            | simulation.test.ts                                           |
| D10                             | Raw malformed JSON rejected before original workflow                                                         | advanced.test.ts (422 before simulateLead)                   |
| D14–D16                         | Concurrent writes, lost rows and uniqueness                                                                  | No production guarantee or reproduction of races             |

La API recibe un objeto de solicitud con body desconocido. Una cadena como body es una entrada inválida (400). El rechazo 422 del analizador HTTP original no corresponde a esta capa. No se verificaron tipos de celdas, confirmaciones perdidas ni comportamiento de Google Sheets. No se midió cobertura porcentual.
