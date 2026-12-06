// Practice problem generators. Each returns {q, ans, unit, tol, steps[]}; answers are computed here, not hand-typed.
const rnd = (a, b, step = 1) => a + step * Math.floor(Math.random() * ((b - a) / step + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const f = (x, d = 3) => {
  if (x === 0) return "0";
  const m = Math.pow(10, d - 1 - Math.floor(Math.log10(Math.abs(x))));
  return String(Math.round(x * m) / m);
};
const pad = (a) => a.map((v) => f(v, 4)).join(", ");

const PROBLEMS = [
  { id: "venturi", topic: "Flow", title: "Venturi tube: volume flow from Δp", gen() {
    const D1 = pick([100, 150, 200, 250]), b = pick([0.4, 0.5, 0.6, 0.7]), D2 = D1 * b, dp = rnd(2000, 20000, 1000), rho = 998;
    const E = 1 / Math.sqrt(1 - Math.pow(b, 4)), A2 = Math.PI * Math.pow(D2 / 1000, 2) / 4, Q = E * A2 * Math.sqrt(2 * dp / rho);
    return { q: `Water (ρ = ${rho} kg/m³) flows through a horizontal Venturi tube. Pipe diameter D₁ = ${D1} mm, throat D₂ = ${D2} mm. The pressure difference p₁ − p₂ = ${dp} Pa. Find the volume flow rate in l/s.`,
      ans: Q * 1000, unit: "l/s", tol: 0.03,
      steps: [`β = D₂/D₁ = ${f(b)}; β⁴ = ${f(Math.pow(b, 4))}`, `E = 1/√(1 − β⁴) = ${f(E)}`, `A₂ = πD₂²/4 = ${f(A2, 4)} m²`, `√(2Δp/ρ) = √(2·${dp}/${rho}) = ${f(Math.sqrt(2 * dp / rho))} m/s`, `Q = E·A₂·√(2Δp/ρ) = ${f(Q, 4)} m³/s = ${f(Q * 1000)} l/s`] };
  }},
  { id: "pitotair", topic: "Flow", title: "Pitot-static tube in air (Δp known)", gen() {
    const pd = rnd(40, 400, 10), p = pick([100, 101.3, 98]) * 1000, tc = rnd(10, 30, 5), T = tc + 273.15, rho = p / (287 * T), w = Math.sqrt(2 * pd / rho);
    return { q: `A Pitot-static tube in an air duct reads a dynamic pressure p_dyn = ${pd} Pa. Air pressure p = ${p / 1000} kPa, temperature ${tc} °C (R = 287 J/kgK). What is the flow velocity in m/s?`,
      ans: w, unit: "m/s", tol: 0.03,
      steps: [`T = ${tc} + 273.15 = ${f(T)} K`, `ρ = p/(RT) = ${p}/(287·${f(T)}) = ${f(rho)} kg/m³`, `w = √(2·p_dyn/ρ) = √(2·${pd}/${f(rho)}) = ${f(w)} m/s`] };
  }},
  { id: "pitotman", topic: "Flow", title: "Pitot-static tube with water micromanometer", gen() {
    const H = rnd(5, 40, 1), pd = 1000 * 9.81 * H / 1000, rho = 1.2, w = Math.sqrt(2 * pd / rho);
    return { q: `A Pitot-static tube is connected to a water manometer (ρ_water = 1000 kg/m³, g = 9.81). The height difference is H = ${H} mm. Air density ρ = ${rho} kg/m³. Find the air velocity in m/s.`,
      ans: w, unit: "m/s", tol: 0.03,
      steps: [`p_dyn = ρ_water·g·H = 1000·9.81·${H / 1000} = ${f(pd)} Pa  (manometer liquid density!)`, `w = √(2·p_dyn/ρ_air) = √(2·${f(pd)}/${rho}) = ${f(w)} m/s`, `Trap: use the AIR density in the velocity formula, the WATER density only for p_dyn.`] };
  }},
  { id: "density", topic: "Flow", title: "Air density from p and T", gen() {
    const p = rnd(95, 105, 1) * 1000, tc = rnd(0, 40, 5), T = tc + 273.15, rho = p / (287 * T);
    return { q: `Air at p = ${p / 1000} kPa and ${tc} °C. Calculate the density (R = 287 J/kgK).`, ans: rho, unit: "kg/m³", tol: 0.02,
      steps: [`T = ${f(T)} K`, `ρ = p/(RT) = ${p}/(287·${f(T)}) = ${f(rho)} kg/m³`] };
  }},
  { id: "baro", topic: "Pressure", title: "Barometer at a different height", gen() {
    const p0 = rnd(1000, 1025, 1), h = pick([50, 85, 120, 200]), dp = 1.2 * 9.81 * h / 100, p = p0 - dp;
    return { q: `The weather service gives a pressure of ${p0} hPa at the reference level. The laboratory is ${h} m higher. Air density 1.20 kg/m³, g = 9.81. What is the pressure at the lab in mbar?`, ans: p, unit: "mbar", tol: 0.002,
      steps: [`Δp = ρgΔh = 1.2·9.81·${h} = ${f(1.2 * 9.81 * h)} Pa = ${f(dp)} mbar`, `p = ${p0} − ${f(dp)} = ${f(p, 5)} mbar`] };
  }},
  { id: "transmitter", topic: "Pressure", title: "4…20 mA transmitter and shunt", gen() {
    const pmax = pick([4, 6, 10, 16]), U = pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5]), I = U / 250 * 1000, p = (I - 4) / 16 * pmax;
    return { q: `A pressure transmitter (0…${pmax} bar → 4…20 mA) is connected through a 250 Ω shunt. The data acquisition measures U = ${U} V. What is the pressure in bar?`, ans: p, unit: "bar", tol: 0.03,
      steps: [`I = U/R = ${U}/250 = ${f(I)} mA`, `fraction of range = (I − 4)/16 = ${f((I - 4) / 16)}`, `p = ${f((I - 4) / 16)}·${pmax} = ${f(p)} bar`] };
  }},
  { id: "power", topic: "Other", title: "Shaft power from torque and rpm", gen() {
    const M = rnd(50, 400, 10), rpm = pick([750, 1000, 1500, 3000]), n = rpm / 60, w = 2 * Math.PI * n, P = M * w;
    return { q: `A shaft carries torque M = ${M} Nm at ${rpm} rpm. Calculate the shaft power in kW.`, ans: P / 1000, unit: "kW", tol: 0.02,
      steps: [`n = ${rpm}/60 = ${f(n)} 1/s`, `ω = 2πn = ${f(w)} rad/s`, `P = Mω = ${M}·${f(w)} = ${f(P)} W = ${f(P / 1000)} kW`] };
  }},
  { id: "pump", topic: "Other", title: "Pump hydraulic power", gen() {
    const Q = rnd(10, 60, 5), H = rnd(10, 40, 5), P = 1000 * 9.81 * H * Q / 1000;
    return { q: `A pump delivers ${Q} l/s of water against a head H = ${H} m (ρ = 1000 kg/m³, g = 9.81). Hydraulic power in kW?`, ans: P / 1000, unit: "kW", tol: 0.02,
      steps: [`p = ρgH = 1000·9.81·${H} = ${f(1000 * 9.81 * H)} Pa`, `Q = ${Q / 1000} m³/s`, `P = pQ = ${f(P)} W = ${f(P / 1000)} kW`] };
  }},
  { id: "reynolds", topic: "Flow", title: "Reynolds number (laminar or turbulent?)", gen() {
    const D = pick([20, 50, 100]), w = pick([0.05, 0.1, 0.5, 1, 2]), nu = 1.0e-6, Re = w * D / 1000 / nu;
    return { q: `Water (ν = 1.0·10⁻⁶ m²/s) flows at ${w} m/s in a pipe of D = ${D} mm. Calculate Re. (Then decide: laminar or turbulent?)`, ans: Re, unit: "", tol: 0.02,
      steps: [`Re = wD/ν = ${w}·${D / 1000}/${nu} = ${f(Re)}`, Re < 2300 ? "Re < 2300 → laminar" : "Re > 2300 → turbulent"] };
  }},
  { id: "profile", topic: "Flow", title: "Flow from a 5-point velocity traverse", gen() {
    const v = [0, 1, 2, 3, 4].map(() => rnd(40, 70, 1) / 10), D = pick([300, 400, 500, 600]), w = v.reduce((a, b) => a + b, 0) / 5, Q = w * Math.PI * Math.pow(D / 1000, 2) / 4;
    return { q: `A Pitot traverse in a round duct (D = ${D} mm) gives velocities ${v.join(", ")} m/s (5-point method). Find the volume flow in m³/s.`, ans: Q, unit: "m³/s", tol: 0.03,
      steps: [`mean velocity w̄ = (${v.join(" + ")})/5 = ${f(w)} m/s`, `A = πD²/4 = ${f(Math.PI * Math.pow(D / 1000, 2) / 4, 4)} m²`, `Q = w̄·A = ${f(Q)} m³/s`] };
  }},
  { id: "lsm", topic: "LSM", title: "Least squares: calibration slope", gen() {
    const xs = [0, 2, 4, 6, 8], a0 = pick([0, 1, 2]), b0 = pick([1.5, 2, 2.5, 3]), noise = [0.2, -0.3, 0.1, 0.3, -0.2];
    const ys = xs.map((x, i) => Math.round((a0 + b0 * x + noise[i]) * 10) / 10);
    const n = 5, Sx = xs.reduce((a, b) => a + b), Sy = ys.reduce((a, b) => a + b), Sxy = xs.reduce((a, x, i) => a + x * ys[i], 0), Sxx = xs.reduce((a, x) => a + x * x, 0);
    const slope = (n * Sxy - Sx * Sy) / (n * Sxx - Sx * Sx), icpt = (Sy - slope * Sx) / n;
    return { q: `Calibration data (x = input, y = output):<br>x: ${xs.join(", ")}<br>y: ${ys.join(", ")}<br>Fit y = a + b·x by least squares. What is the slope b?`, ans: slope, unit: "", tol: 0.02,
      steps: [`n = 5, Σx = ${Sx}, Σy = ${f(Sy)}, Σxy = ${f(Sxy)}, Σx² = ${Sxx}`, `slope = (nΣxy − ΣxΣy)/(nΣx² − (Σx)²) = (${f(n * Sxy)} − ${f(Sx * Sy)})/(${n * Sxx} − ${Sx * Sx}) = ${f(slope)}`, `intercept = (Σy − slope·Σx)/n = ${f(icpt)}`, `Check: the line passes through (x̄, ȳ) = (${Sx / n}, ${f(Sy / n)})`] };
  }},
  { id: "ci", topic: "Statistics", title: "Mean, s, and small-sample confidence interval", gen() {
    const n = pick([4, 5, 6, 8]), base = rnd(100, 200, 5) / 10, data = Array.from({ length: n }, () => base + rnd(-5, 5, 1) / 10);
    const m = data.reduce((a, b) => a + b) / n, s = Math.sqrt(data.reduce((a, x) => a + (x - m) * (x - m), 0) / (n - 1)), u = s / Math.sqrt(n);
    const t = TTABLE.rows[n - 2][2], hw = t * u;
    return { q: `${n} repeated readings: ${data.map((d) => f(d, 4)).join(", ")}.<br>Calculate the 95.4 % confidence half-width (±) of the mean using Student's t (table: dof = n−1).`, ans: hw, unit: "", tol: 0.05,
      steps: [`m = ${f(m, 4)}`, `s = √(Σ(xᵢ − m)²/(n−1)) = ${f(s, 4)}`, `u = s/√n = ${f(s, 4)}/√${n} = ${f(u, 4)}`, `dof = ${n - 1} → t(95.4 %) = ${t}`, `± t·u = ${t}·${f(u, 4)} = ${f(hw, 3)}`, `Result: ${f(m, 4)} ± ${f(hw, 3)}`] };
  }},
  { id: "large", topic: "Statistics", title: "Large-sample confidence interval", gen() {
    const n = pick([36, 49, 64, 100]), s = pick([0.3, 0.4, 0.5, 1.2]), lam = pick([1, 2, 3]), m = rnd(50, 200, 5) / 10, hw = lam * s / Math.sqrt(n), lvl = { 1: "68.3", 2: "95.4", 3: "99.7" }[lam];
    return { q: `n = ${n} repeated measurements gave mean ${m} kg/s and s = ${s} kg/s. Find the ± uncertainty of the mean at ${lvl} % confidence (λ = ${lam}).`, ans: hw, unit: "kg/s", tol: 0.03,
      steps: [`u = s/√n = ${s}/${Math.sqrt(n)} = ${f(s / Math.sqrt(n), 4)}`, `± λu = ${lam}·${f(s / Math.sqrt(n), 4)} = ${f(hw, 3)} kg/s`, `Single reading would be ±λs = ${f(lam * s)} (${f(Math.sqrt(n))}× larger).`] };
  }},
  { id: "rhounc", topic: "Statistics", title: "Uncertainty of density", gen() {
    const p = pick([100000, 101325]), ep = pick([100, 200, 240, 500]), T = pick([288, 293, 300]), eT = pick([0.3, 0.5, 1]), ER = pick([0.04, 0.1]) / 100;
    const Ep = ep / p, ET = eT / T, E = Math.sqrt(Ep * Ep + ET * ET + ER * ER) * 100;
    return { q: `Density ρ = p/(RT). p = ${p} Pa with e_p = ±${ep} Pa, T = ${T} K with e_T = ±${eT} K, relative uncertainty of R is ±${ER * 100} %. Find E_ρ in %.`, ans: E, unit: "%", tol: 0.03,
      steps: [`E_p = ${ep}/${p} = ${f(Ep * 100)} %`, `E_T = ${eT}/${T} = ${f(ET * 100)} %`, `E_R = ${ER * 100} %`, `E_ρ = √(E_p² + E_T² + E_R²) = ${f(E)} %`] };
  }},
  { id: "qmunc", topic: "Statistics", title: "Mass-flow uncertainty (Δp meter)", gen() {
    const EC = pick([0.5, 0.8, 1]), Ee = pick([0.2, 0.4]), Ed = 0.03, ED = 0.1, dp = pick([2000, 5000, 10000]), edp = pick([50, 100, 200]), Er = pick([0.2, 0.25, 0.5]), b = pick([0.4, 0.5, 0.6]);
    const k = Math.pow(b, 4) / (1 - Math.pow(b, 4)), Edp = edp / dp * 100;
    const E = Math.sqrt(EC * EC + Ee * Ee + 4 * Ed * Ed * Math.pow(1 + k, 2) + 0.25 * Edp * Edp + 0.25 * Er * Er + 4 * ED * ED * k * k);
    return { q: `Orifice/Venturi mass flow (95.4 %). E_C = ${EC} %, E_ε = ${Ee} %, E_d = ${Ed} %, E_D = ${ED} %, Δp = ${dp} Pa ± ${edp} Pa, E_ρ = ${Er} %, β = ${b}. Find E_qm in %.<br><small>E_qm = √(E_C² + E_ε² + 4E_d²(1+β⁴/(1−β⁴))² + ¼E_Δp² + ¼E_ρ² + 4E_D²(β⁴/(1−β⁴))²)</small>`, ans: E, unit: "%", tol: 0.03,
      steps: [`β⁴/(1−β⁴) = ${f(k, 4)}`, `E_Δp = ${edp}/${dp} = ${f(Edp)} %`, `terms: ${f(EC * EC, 3)} + ${f(Ee * Ee, 3)} + ${f(4 * Ed * Ed * Math.pow(1 + k, 2), 3)} + ${f(0.25 * Edp * Edp, 3)} + ${f(0.25 * Er * Er, 3)} + ${f(4 * ED * ED * k * k, 3)}`, `E_qm = √(sum) = ${f(E)} %`, `Largest contributors dominate: Δp (÷2) and C, ε.`] };
  }},
  { id: "humid", topic: "Humidity", title: "Humidity ratio from RH", gen() {
    const t = pick([10, 15, 18, 20, 25]), pv_sat = { 10: 1228, 15: 1706, 18: 2060, 20: 2339, 25: 3169 }[t], phi = pick([40, 50, 60, 70, 80]) / 100, p = 100000, pv = phi * pv_sat, x = 0.622 * pv / (p - pv);
    return { q: `Air at ${t} °C, φ = ${phi * 100} %, total pressure p = 100 kPa. The saturation pressure at ${t} °C is p'_v = ${pv_sat} Pa. Find the humidity ratio x in g/kg dry air.`, ans: x * 1000, unit: "g/kg", tol: 0.03,
      steps: [`p_v = φ·p'_v = ${phi}·${pv_sat} = ${f(pv)} Pa`, `x = 0.622·p_v/(p − p_v) = 0.622·${f(pv)}/(${p} − ${f(pv)}) = ${f(x, 4)} kg/kg = ${f(x * 1000)} g/kg`] };
  }},
  { id: "assmann", topic: "Humidity", title: "Relative humidity from wet-bulb (Assmann)", gen() {
    const sat = (tc) => { const T = tc + 273.15; return Math.pow(10, 28.59051 - 8.2 * Math.log10(T) + 0.0024804 * T - 3142.31 / T) * 100; }; // kPa
    const t = pick([20, 22, 25, 28]), tm = t - pick([4, 6, 8, 10]), p = 101.325, pvs_m = sat(tm), pv = pvs_m - 6.35e-4 * p * (t - tm), phi = pv / sat(t) * 100;
    return { q: `Psychrometer: dry bulb t = ${t} °C, wet bulb t_m = ${tm} °C, p = 101.325 kPa. Use p_v = p'_v(t_m) − A·p·(t − t_m), A = 6.35·10⁻⁴ 1/K, with p'_v(${tm} °C) = ${f(pvs_m)} kPa and p'_v(${t} °C) = ${f(sat(t))} kPa. Find RH in %.`, ans: phi, unit: "%", tol: 0.04,
      steps: [`p_v = ${f(pvs_m)} − 6.35·10⁻⁴·101.325·${t - tm} = ${f(pv)} kPa`, `φ = p_v/p'_v(t) = ${f(pv)}/${f(sat(t))} = ${f(phi)} %`, `Check with the Mollier chart: t and t_m cross at about this RH.`] };
  }},
];
