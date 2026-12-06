import { Button } from "@/components/ui/button"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import { modeNames, type Mode } from "@/lib/scientific-modes"
import type { AngleMode, NumberSettings } from "@/lib/scientific-calculator"

export type DeviceSettings = NumberSettings & {
  angle: AngleMode
  math: boolean
  mixed: boolean
  frequency: boolean
  polar: boolean
}
export const defaultSettings: DeviceSettings = {
  angle: "DEG",
  format: "norm1",
  digits: 3,
  math: true,
  mixed: false,
  frequency: false,
  polar: false,
}
export type Menu = "mode" | "setup" | "convertAngle" | "reset"
const angles = ["DEG", "RAD", "GRA"] as const
const formats = ["norm1", "norm2", "fix", "sci"] as const
const formatLabels = {
  norm1: "Norm 1",
  norm2: "Norm 2",
  fix: "Fix",
  sci: "Sci",
} as const
export function CalculatorMenu({
  menu,
  settings,
  onSettings,
  onClose,
  onConvert,
  onReset,
  activeMode,
  onMode,
}: {
  menu: Menu
  settings: DeviceSettings
  onSettings: (settings: DeviceSettings) => void
  onClose: () => void
  onConvert: (angle: AngleMode) => void
  onReset: (scope: "setup" | "memory" | "all") => void
  activeMode: Mode
  onMode: (mode: Mode) => void
}) {
  const { t, language } = useTranslations()
  return (
    <div
      data-device-menu
      onKeyDown={(event) => {
        if (menu === "mode" && /^[1-8]$/.test(event.key)) {
          event.preventDefault()
          onMode(modeNames[Number(event.key) - 1])
        }
      }}
      className="max-h-[min(14rem,35dvh)] space-y-2 overflow-y-auto py-1 text-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-current/30 pb-1">
        <strong>{t(`device.${menu}`)}</strong>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="text-current hover:bg-black/10"
          onClick={onClose}
        >
          {t("device.closeMenu")}
        </Button>
      </div>
      {menu === "mode" && (
        <div className="grid grid-cols-2 gap-1">
          {modeNames.map((mode, index) => (
            <Button
              key={mode}
              type="button"
              variant="ghost"
              size="xs"
              aria-pressed={mode === activeMode}
              className={mode === activeMode ? "bg-black/15" : ""}
              onClick={() => onMode(mode)}
            >
              {localizeNumber(index + 1, language)} {mode}
            </Button>
          ))}
        </div>
      )}
      {(menu === "setup" || menu === "convertAngle") && (
        <fieldset className="space-y-1">
          <legend>{t("device.angleUnit")}</legend>
          <div className="flex flex-wrap gap-1">
            {angles.map((angle) => (
              <Button
                key={angle}
                type="button"
                variant="ghost"
                size="xs"
                aria-pressed={settings.angle === angle}
                className={settings.angle === angle ? "bg-black/15" : ""}
                onClick={() =>
                  menu === "setup"
                    ? onSettings({ ...settings, angle })
                    : onConvert(angle)
                }
              >
                {t(`device.${angle}`)}
              </Button>
            ))}
          </div>
        </fieldset>
      )}
      {menu === "setup" && (
        <>
          <fieldset className="space-y-1">
            <legend>{t("device.numberFormat")}</legend>
            <div className="flex flex-wrap items-center gap-1">
              {formats.map((format) => (
                <Button
                  key={format}
                  type="button"
                  variant="ghost"
                  size="xs"
                  aria-pressed={settings.format === format}
                  className={settings.format === format ? "bg-black/15" : ""}
                  onClick={() => onSettings({ ...settings, format })}
                >
                  {formatLabels[format]}
                </Button>
              ))}
              {(settings.format === "fix" || settings.format === "sci") && (
                <label className="inline-flex items-center gap-1">
                  {t("device.digits")}
                  <select
                    value={settings.digits}
                    onChange={(event) =>
                      onSettings({
                        ...settings,
                        digits: Number(event.currentTarget.value),
                      })
                    }
                    className="rounded border border-current bg-transparent px-1"
                  >
                    {Array.from({ length: 10 }, (_, value) => (
                      <option key={value} value={value}>
                        {localizeNumber(value, language)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </fieldset>
          <fieldset className="space-y-1">
            <legend>{t("device.displayFormat")}</legend>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              aria-pressed={settings.math}
              className={settings.math ? "bg-black/15" : ""}
              onClick={() => onSettings({ ...settings, math: true })}
            >
              {t("device.math")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              aria-pressed={!settings.math}
              className={!settings.math ? "bg-black/15" : ""}
              onClick={() => onSettings({ ...settings, math: false })}
            >
              {t("device.line")}
            </Button>
          </fieldset>
          <fieldset className="space-y-1">
            <legend>{t("device.fractionFormat")}</legend>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              aria-label={t("device.mixedFormat")}
              aria-pressed={settings.mixed}
              className={settings.mixed ? "bg-black/15" : ""}
              onClick={() => onSettings({ ...settings, mixed: true })}
            >
              a b/c
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              aria-label={t("device.improper")}
              aria-pressed={!settings.mixed}
              className={!settings.mixed ? "bg-black/15" : ""}
              onClick={() => onSettings({ ...settings, mixed: false })}
            >
              d/c
            </Button>
          </fieldset>
          <fieldset className="space-y-1">
            <legend>{t("device.frequency")}</legend>
            {[true, false].map((frequency) => (
              <Button
                key={String(frequency)}
                type="button"
                variant="ghost"
                size="xs"
                aria-pressed={settings.frequency === frequency}
                onClick={() => onSettings({ ...settings, frequency })}
              >
                {t(frequency ? "device.on" : "device.off")}
              </Button>
            ))}
          </fieldset>
          <fieldset className="space-y-1">
            <legend>{t("device.complexFormat")}</legend>
            {[false, true].map((polar) => (
              <Button
                key={String(polar)}
                type="button"
                variant="ghost"
                size="xs"
                aria-pressed={settings.polar === polar}
                onClick={() => onSettings({ ...settings, polar })}
              >
                {polar ? "r∠θ" : "a+bi"}
              </Button>
            ))}
          </fieldset>
        </>
      )}
      {menu === "reset" && (
        <div className="grid grid-cols-3 gap-1">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onReset("setup")}
          >
            {t("device.clearSetup")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onReset("memory")}
          >
            {t("device.clearMemory")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onReset("all")}
          >
            {t("device.clearEverything")}
          </Button>
        </div>
      )}
    </div>
  )
}
