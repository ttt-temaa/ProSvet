"use client";

import { useMemo, useState } from "react";
import { monthsLabel, rub } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useLead } from "@/components/forms/LeadModal";

export function PaybackCalculator({
  compact,
  variant = "default",
}: {
  compact?: boolean;
  variant?: "default" | "modern";
}) {
  if (variant === "modern") {
    return <ModernCalculator />;
  }

  return <DefaultCalculator compact={compact} />;
}

function DefaultCalculator({ compact }: { compact?: boolean }) {
  const { open } = useLead();
  const [qty, setQty] = useState(40);
  const [oldW, setOldW] = useState(250);
  const [newW, setNewW] = useState(80);
  const [hours, setHours] = useState(12);
  const [days, setDays] = useState(22);
  const [tariff, setTariff] = useState(8);
  const [equip, setEquip] = useState(0);
  const [mount, setMount] = useState(0);

  const result = useMemo(() => {
    const nowYear = (qty * oldW * hours * days * 12 * tariff) / 1000;
    const afterYear = (qty * newW * hours * days * 12 * tariff) / 1000;
    const year = Math.max(0, nowYear - afterYear);
    const month = year / 12;
    const capex = equip + mount;
    const payback = month > 0 && capex > 0 ? capex / month : 0;
    return { nowYear, afterYear, year, payback };
  }, [qty, oldW, newW, hours, days, tariff, equip, mount]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="grid gap-3">
        <Field label="Количество светильников" value={qty} onChange={setQty} />
        <Field label="Мощность старых, Вт" value={oldW} onChange={setOldW} />
        <Field label="Мощность новых, Вт" value={newW} onChange={setNewW} />
        <Field label="Часов работы в сутки" value={hours} onChange={setHours} />
        <Field label="Рабочих дней в месяце" value={days} onChange={setDays} />
        <Field label="Стоимость кВт·ч, ₽" value={tariff} onChange={setTariff} step={0.1} />
        {!compact && (
          <>
            <Field label="Стоимость оборудования, ₽" value={equip} onChange={setEquip} />
            <Field label="Стоимость монтажа, ₽" value={mount} onChange={setMount} />
          </>
        )}
      </div>
      <div className="rounded-3xl bg-ink p-6 text-white">
        <p className="text-xs uppercase tracking-[0.14em] text-white/50">Предварительный расчёт</p>
        <dl className="mt-5 grid gap-4">
          <Row k="Текущие расходы" v={rub(result.nowYear) + " / год"} />
          <Row k="После модернизации" v={rub(result.afterYear) + " / год"} />
          <Row k="Экономия в год" v={rub(result.year)} />
          {!compact && (
            <Row k="Срок окупаемости" v={equip + mount > 0 ? monthsLabel(result.payback) : "укажите стоимость"} />
          )}
        </dl>
        <p className="mt-5 text-xs text-white/50">
          Расчёт является предварительным. Точный результат зависит от параметров объекта и выбранного оборудования.
        </p>
        <Button className="mt-6 w-full" onClick={() => open("calc")}>
          Получить точный расчёт
        </Button>
      </div>
    </div>
  );
}

function ModernCalculator() {
  const { open } = useLead();
  const [oldQty, setOldQty] = useState(100);
  const [oldW, setOldW] = useState(400);
  const [hours, setHours] = useState(12);
  const [days, setDays] = useState(22);
  const [newQty, setNewQty] = useState(100);
  const [newW, setNewW] = useState(150);
  const [tariff, setTariff] = useState(10);
  const [capex, setCapex] = useState(1_000_000);

  const result = useMemo(() => {
    const nowYear = (oldQty * oldW * hours * days * 12 * tariff) / 1000;
    const afterYear = (newQty * newW * hours * days * 12 * tariff) / 1000;
    const year = Math.max(0, nowYear - afterYear);
    const month = year / 12;
    const payback = month > 0 && capex > 0 ? capex / month : 0;
    return { nowYear, afterYear, year, payback };
  }, [oldQty, oldW, hours, days, newQty, newW, tariff, capex]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-[1.75rem] bg-soft p-5 md:p-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Количество старых светильников" unit="шт." value={oldQty} onChange={setOldQty} />
          <Field label="Мощность старого светильника" unit="Вт" value={oldW} onChange={setOldW} />
          <Field label="Часов работы в сутки" unit="ч" value={hours} onChange={setHours} />
          <Field label="Рабочих дней в месяце" unit="дн." value={days} onChange={setDays} />
          <Field label="Количество новых светильников" unit="шт." value={newQty} onChange={setNewQty} />
          <Field label="Мощность нового светильника" unit="Вт" value={newW} onChange={setNewW} />
          <Field label="Тариф на электроэнергию" unit="₽/кВт·ч" value={tariff} onChange={setTariff} step={0.1} />
          <Field label="Затраты на модернизацию" unit="₽" value={capex} onChange={setCapex} />
        </div>
        <p className="mt-5 text-sm text-muted">
          Расчёт учитывает экономию электроэнергии без учёта затрат на обслуживание светильников.
        </p>
        <dl className="mt-6 grid gap-3 border-t border-line pt-5">
          <RowInk k="Расход сейчас" v={rub(result.nowYear) + " / год"} />
          <RowInk k="После модернизации" v={rub(result.afterYear) + " / год"} />
          <RowInk k="Экономия" v={rub(result.year) + " / год"} />
          <RowInk k="Срок окупаемости" v={capex > 0 ? monthsLabel(result.payback) : "укажите затраты"} />
        </dl>
      </div>
      <div className="rounded-[1.75rem] bg-soft p-6 md:p-8">
        <h3 className="text-2xl font-semibold tracking-[-0.03em]">Не знаете исходных данных?</h3>
        <p className="mt-3 text-muted">
          Поможем их определить и бесплатно рассчитаем срок окупаемости модернизации вашего объекта.
        </p>
        <Button className="mt-6" onClick={() => open("calc")}>
          Получить расчёт
        </Button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  step = 1,
  unit,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  unit?: string;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span>
        {label}
        {unit ? <span className="text-muted"> {unit}</span> : null}
      </span>
      <input
        type="number"
        min={0}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="field"
      />
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-3">
      <dt className="text-sm text-white/60">{k}</dt>
      <dd className="text-lg font-semibold tracking-[-0.03em]">{v}</dd>
    </div>
  );
}

function RowInk({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <dt className="text-sm text-muted">{k}</dt>
      <dd className="text-base font-semibold tracking-[-0.03em]">{v}</dd>
    </div>
  );
}
