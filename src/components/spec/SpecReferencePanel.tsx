'use client';

import { Check, Copy, SquareArrowOutUpRight, X } from 'lucide-react';
import type { SpecPreviewData } from '@/lib/spec/reference';
import { useCopy } from '@/components/providers/InteractionProvider';
import styles from './SpecReferencePanel.module.css';

type Props = {
  name: string;
  sourceUrl: string;
  preview: SpecPreviewData;
  intro?: string;
};

function paintIsLight(hex: string) {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const linear = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722 > 0.5;
}

function previewFontFamily(name: string) {
  switch (name) {
    case 'Inter':
      return 'var(--font-inter), Helvetica, sans-serif';
    case 'Geist':
      return 'var(--font-geist), Helvetica, sans-serif';
    case 'Manrope':
      return "var(--font-manrope), 'PingFang SC', sans-serif";
    default:
      return `${JSON.stringify(name)}, Helvetica, sans-serif`;
  }
}

export function SpecReferencePanel({ name, sourceUrl, preview, intro }: Props) {
  const copy = useCopy();

  return (
    <article className={styles.reference} aria-label={`${name} 设计规范预览`}>
      <section className={styles.hero} aria-labelledby="spec-reference-title">
        <div className={styles.titleRow}>
          <h1 id="spec-reference-title">{name}</h1>
          <a href={sourceUrl} target="_blank" rel="noreferrer" className={styles.source}>
            <span>{sourceUrl}</span>
            <SquareArrowOutUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </div>
        {intro && <p className={styles.tagline}>{intro}</p>}
        <p className={styles.intro}>{preview.description}</p>
      </section>

      <section className={styles.section} aria-labelledby="spec-colors-title">
        <h2 id="spec-colors-title">Color Palette</h2>
        <div className={styles.groupStack}>
          {preview.colors.map(({ group, items }) => (
            <div key={group}>
              <h3 className={styles.eyebrow}>{group}</h3>
              <div className={styles.colorGrid}>
                {items.map(({ name: role, hex }) => (
                  <button
                    key={`${role}-${hex}`}
                    type="button"
                    className={styles.swatch}
                    onClick={() => copy(hex, '色值')}
                    aria-label={`复制${role}色值 ${hex}`}
                  >
                    <span className={styles.paint} style={{ backgroundColor: hex }}>
                      <span
                        className={`${styles.copyHint} ${paintIsLight(hex) ? styles.darkHint : ''}`}
                      >
                        <Copy size={11} strokeWidth={2} aria-hidden="true" />
                        Copy
                      </span>
                    </span>
                    <span className={styles.swatchName}>{role}</span>
                    <span className={styles.swatchValue}>{hex}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="spec-typography-title">
        <h2 id="spec-typography-title">Typography</h2>
        <div className={styles.typeHead}>
          <h3 className={styles.eyebrow}>Type Scale</h3>
          <span className={styles.eyebrow}>{preview.typeScale.length} 个层级</span>
        </div>
        {preview.typeScale.length > 0 ? (
          <div className={styles.typeScale}>
            {preview.typeScale.map((type, index) => (
              <div
                className={styles.typeRow}
                key={`${index}-${type.name}-${type.size}-${type.weight}`}
              >
                <div className={styles.typeMeta}>
                  <span>{type.name}</span>
                  <span>
                    {type.size}px · {type.weight}
                  </span>
                </div>
                <div
                  className={styles.typeSample}
                  style={{
                    fontFamily: previewFontFamily(type.family),
                    fontSize: type.size,
                    fontWeight: type.weight,
                  }}
                >
                  设计语言 Aa Bb 012
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>尚未记录字号层级。</p>
        )}
        <h3 className={`${styles.eyebrow} ${styles.fontHeading}`}>Fonts</h3>
        <div className={styles.fontList}>
          {preview.fonts.map((font, index) => {
            const sizes = [
              ...new Set(
                preview.typeScale
                  .filter((type) => type.family === font.family)
                  .map((type) => type.size),
              ),
            ];
            return (
              <div className={styles.fontRow} key={`${font.family}-${index}`}>
                <span className={styles.fontEyebrow}>{index === 0 ? 'Primary' : 'Secondary'}</span>
                <button
                  type="button"
                  className={styles.fontName}
                  style={{ fontFamily: previewFontFamily(font.family) }}
                  onClick={() => copy(font.family, '字族')}
                  title="复制字族名称"
                >
                  {font.family}
                </button>
                <div className={styles.fontStats}>
                  <div>
                    <span>Weight</span>
                    <span>{font.weights.join(', ')}</span>
                  </div>
                  {sizes.length > 0 && (
                    <div>
                      <span>Sizes</span>
                      <span>{sizes.map((size) => `${size}px`).join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="spec-metrics-title">
        <h2 id="spec-metrics-title">Spacing &amp; Shape</h2>
        <div className={styles.metricStack}>
          <div>
            <h3 className={styles.eyebrow}>Spacing</h3>
            <div className={styles.tableFrame}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th scope="col">序号</th>
                    <th scope="col">Value</th>
                    <th scope="col">Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.spacing.map((value, index) => (
                    <tr key={`${index}-${value}`}>
                      <td>{String(index + 1).padStart(2, '0')}</td>
                      <td>
                        <button
                          type="button"
                          className={styles.metricValue}
                          onClick={() => copy(`${value}px`, '间距')}
                          aria-label={`复制间距 ${value}px`}
                        >
                          {value}px
                        </button>
                      </td>
                      <td>
                        <span
                          className={styles.barPreview}
                          style={{ width: Math.min(Math.abs(value), 240) }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <h3 className={styles.eyebrow}>Border Radius</h3>
            <div className={styles.tableFrame}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th scope="col">Element</th>
                    <th scope="col">Value</th>
                    <th scope="col">Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.radius.map(({ name: radiusName, value }) => (
                    <tr key={radiusName}>
                      <td>{radiusName}</td>
                      <td>
                        <button
                          type="button"
                          className={styles.metricValue}
                          onClick={() =>
                            copy(typeof value === 'number' ? `${value}px` : value, '圆角')
                          }
                          aria-label={`复制${radiusName}圆角 ${typeof value === 'number' ? `${value}px` : value}`}
                        >
                          {typeof value === 'number' ? `${value}px` : value}
                        </button>
                      </td>
                      <td>
                        <span className={styles.radiusWindow}>
                          <span className={styles.radiusShape} style={{ borderRadius: value }} />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <h3 className={styles.eyebrow}>Elevation</h3>
            {preview.shadows?.length ? (
              <div className={styles.tableFrame}>
                <table className={styles.dataTable}>
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.shadows.map((shadow) => (
                      <tr key={shadow.name}>
                        <td>{shadow.name}</td>
                        <td>
                          <button
                            type="button"
                            className={`${styles.metricValue} ${styles.shadowValue}`}
                            onClick={() => copy(shadow.value, '阴影')}
                          >
                            {shadow.value}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className={styles.empty}>此规范未记录阴影参数。</p>
            )}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="spec-guidelines-title">
        <h2 id="spec-guidelines-title">Guidelines</h2>
        <div className={styles.guidelineStack}>
          <div>
            <h3 className={styles.eyebrow}>Do</h3>
            <ul className={styles.guidelineList}>
              {preview.doRules.map((rule) => (
                <li key={rule}>
                  <Check size={16} strokeWidth={2} aria-hidden="true" className={styles.doIcon} />
                  <span>{rule}</span>
                </li>
              ))}
              {preview.doRules.length === 0 && <li className={styles.empty}>暂无有依据的建议。</li>}
            </ul>
          </div>
          <div>
            <h3 className={styles.eyebrow}>Don&apos;t</h3>
            {preview.dontRules.length > 0 ? (
              <ul className={styles.guidelineList}>
                {preview.dontRules.map((rule) => (
                  <li key={rule}>
                    <X size={16} strokeWidth={2} aria-hidden="true" className={styles.dontIcon} />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>暂无有依据的限制建议。</p>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
