import { useState } from 'react';
import DateRangeSlider from '../components/ui/DateRangeSlider';
import DateRangePillSelector from '../components/ui/DateRangePillSelector';
import TimelineScrubber from '../components/ui/TimelineScrubber';
import TimelineScrubberMinimal from '../components/ui/TimelineScrubberMinimal';
import CalendarDateRange from '../components/ui/CalendarDateRange';
import CompactDateSelector from '../components/ui/CompactDateSelector';
import type { RelativeDateRange } from '../types/dateRange';

/**
 * Demo page to showcase all 3 date filter design proposals
 */
export default function DateFilterDemo() {
  const [proposal1State, setProposal1State] = useState<{
    pub: RelativeDateRange;
    resp: RelativeDateRange;
  }>({
    pub: { type: 'days', value: 30 },
    resp: { type: 'days', value: 90 },
  });

  const [proposal2State, setProposal2State] = useState<{
    pub: RelativeDateRange;
    resp: RelativeDateRange;
  }>({
    pub: { type: 'days', value: 30 },
    resp: { type: 'days', value: 90 },
  });

  const [proposal3State, setProposal3State] = useState<{
    pub: RelativeDateRange;
    resp: RelativeDateRange;
  }>({
    pub: { type: 'days', value: 30 },
    resp: { type: 'days', value: 90 },
  });

  const [minimalState, setMinimalState] = useState<{
    pub: RelativeDateRange;
    resp: RelativeDateRange;
  }>({
    pub: { type: 'days', value: 30 },
    resp: { type: 'days', value: 90 },
  });

  const [calendarState, setCalendarState] = useState<{
    pub: RelativeDateRange;
    resp: RelativeDateRange;
  }>({
    pub: { type: 'days', value: 7 },
    resp: { type: 'days', value: 30 },
  });

  const [compactState, setCompactState] = useState<{
    pub: RelativeDateRange;
    resp: RelativeDateRange;
  }>({
    pub: { type: 'days', value: 30 },
    resp: { type: 'days', value: 90 },
  });

  const formatRange = (pub: RelativeDateRange, resp: RelativeDateRange) => {
    return `Publication: ${pub.value}j → Réponse: ${resp.value}j`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-neutral-900 dark:text-white">
            Filtres de Plage Temporelle
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-400">
            Comparez les 3 propositions de design pour le nouveau filtre unifié
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm text-blue-700 dark:text-blue-300">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Interagissez avec chaque composant pour les tester
          </div>
        </div>

        {/* Proposals Grid */}
        <div className="space-y-12">
          {/* Proposal 1 */}
          <section className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <span className="flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded-full text-sm font-bold">
                    1
                  </span>
                  Dual Timeline Slider
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 ml-10">
                  Approche conservatrice avec sliders séparés et presets
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-neutral-500">Implementation: 6-8h</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  {formatRange(proposal1State.pub, proposal1State.resp)}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 shadow-lg border border-neutral-200 dark:border-neutral-700">
              <DateRangeSlider
                onRangeChange={(pub, resp) => setProposal1State({ pub, resp })}
                defaultPubRange={proposal1State.pub}
                defaultRespRange={proposal1State.resp}
              />
            </div>

            {/* Pros/Cons */}
            <div className="grid grid-cols-2 gap-4 ml-10">
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">✅ Avantages</h4>
                <ul className="text-xs text-green-700 dark:text-green-400 space-y-1">
                  <li>• Interaction familière (sliders)</li>
                  <li>• Représentation visuelle du temps</li>
                  <li>• Séparation claire passé/futur</li>
                  <li>• Accessible au clavier</li>
                </ul>
              </div>
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">❌ Inconvénients</h4>
                <ul className="text-xs text-red-700 dark:text-red-400 space-y-1">
                  <li>• Prend beaucoup d'espace vertical</li>
                  <li>• Deux interactions séparées</li>
                  <li>• Difficile sur mobile (dragging)</li>
                  <li>• Granularité limitée</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Proposal 2 */}
          <section className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <span className="flex items-center justify-center w-8 h-8 bg-green-500 text-white rounded-full text-sm font-bold">
                    2
                  </span>
                  Compact Pill Selector
                  <span className="ml-2 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-semibold rounded-full">
                    RECOMMANDÉ
                  </span>
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 ml-10">
                  Moderne et compact avec pills pour plages rapides
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-neutral-500">Implementation: 4-6h</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  {formatRange(proposal2State.pub, proposal2State.resp)}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 shadow-lg border-2 border-green-400 dark:border-green-600">
              <DateRangePillSelector
                onRangeChange={(pub, resp) => setProposal2State({ pub, resp })}
                defaultPubRange={proposal2State.pub}
                defaultRespRange={proposal2State.resp}
              />
            </div>

            {/* Pros/Cons */}
            <div className="grid grid-cols-2 gap-4 ml-10">
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">✅ Avantages</h4>
                <ul className="text-xs text-green-700 dark:text-green-400 space-y-1">
                  <li>• Extrêmement compact (~80px)</li>
                  <li>• Filtrage en 1 clic</li>
                  <li>• Parfait pour mobile</li>
                  <li>• Implémentation rapide</li>
                  <li>• Esthétique moderne</li>
                </ul>
              </div>
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">❌ Inconvénients</h4>
                <ul className="text-xs text-red-700 dark:text-red-400 space-y-1">
                  <li>• Options rapides limitées</li>
                  <li>• Personnalisation = plus de clics</li>
                  <li>• Tooltip peut être nécessaire</li>
                  <li>• Dropdown déconnecté du contrôle</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Proposal 3 */}
          <section className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <span className="flex items-center justify-center w-8 h-8 bg-purple-500 text-white rounded-full text-sm font-bold">
                    3
                  </span>
                  Timeline Visualization Scrubber
                  <span className="ml-2 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-semibold rounded-full">
                    INNOVANT
                  </span>
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 ml-10">
                  Timeline immersive avec heatmap d'activité et manipulation directe
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-neutral-500">Implementation: 12-16h</div>
                <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  {formatRange(proposal3State.pub, proposal3State.resp)}
                </div>
              </div>
            </div>

            <div className="rounded-xl shadow-lg overflow-hidden border border-neutral-200 dark:border-neutral-700">
              <TimelineScrubber
                onRangeChange={(pub, resp) => setProposal3State({ pub, resp })}
                defaultPubRange={proposal3State.pub}
                defaultRespRange={proposal3State.resp}
              />
            </div>

            {/* Pros/Cons */}
            <div className="grid grid-cols-2 gap-4 ml-10">
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">✅ Avantages</h4>
                <ul className="text-xs text-green-700 dark:text-green-400 space-y-1">
                  <li>• Unique et mémorable</li>
                  <li>• Contexte visuel des données</li>
                  <li>• Manipulation intuitive</li>
                  <li>• Feedback en temps réel</li>
                  <li>• Presets + précision</li>
                  <li>• Visuellement impressionnant</li>
                </ul>
              </div>
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">❌ Inconvénients</h4>
                <ul className="text-xs text-red-700 dark:text-red-400 space-y-1">
                  <li>• Plus grand footprint (~160px)</li>
                  <li>• Courbe d'apprentissage</li>
                  <li>• Implémentation complexe</li>
                  <li>• Considérations de performance</li>
                  <li>• Défis sur mobile (touch)</li>
                  <li>• Nécessite données agrégées</li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* Proposal 3 Minimalist */}
        <section className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-8 h-8 bg-indigo-500 text-white rounded-full text-sm font-bold">
                  3b
                </span>
                Timeline Scrubber (Minimalist)
                <span className="ml-2 px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold rounded-full">
                  ÉPURÉ
                </span>
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 ml-10">
                Version minimaliste du scrubber timeline - propre, simple et élégant
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs font-mono text-neutral-500">Implementation: 6-8h</div>
              <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                {formatRange(minimalState.pub, minimalState.resp)}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-xl p-8 shadow-lg border-2 border-indigo-400 dark:border-indigo-600">
            <TimelineScrubberMinimal
              onRangeChange={(pub, resp) => setMinimalState({ pub, resp })}
              defaultPubRange={minimalState.pub}
              defaultRespRange={minimalState.resp}
            />
          </div>

          {/* Pros/Cons */}
          <div className="grid grid-cols-2 gap-4 ml-10">
            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">✅ Avantages</h4>
              <ul className="text-xs text-green-700 dark:text-green-400 space-y-1">
                <li>• Design épuré et moderne</li>
                <li>• Interaction directe intuitive</li>
                <li>• Compact (~120px)</li>
                <li>• Visual feedback clair</li>
                <li>• Presets rapides intégrés</li>
                <li>• Plus simple que Proposal 3</li>
              </ul>
            </div>
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">❌ Inconvénients</h4>
              <ul className="text-xs text-red-700 dark:text-red-400 space-y-1">
                <li>• Pas de contexte visuel des données</li>
                <li>• Interaction moins évidente que pills</li>
                <li>• Dragging peut être délicat sur mobile</li>
                <li>• Moins de guidance utilisateur</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Proposal 4: Calendar Date Range */}
        <section className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-8 h-8 bg-emerald-500 text-white rounded-full text-sm font-bold">
                  4
                </span>
                Calendar Date Range
                <span className="ml-2 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-full">
                  CALENDRIER
                </span>
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 ml-10">
                Vue calendrier avec jours individuels (3 derniers jours) + sélecteurs semaines/mois
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs font-mono text-neutral-500">Implementation: 5-7h</div>
              <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                {formatRange(calendarState.pub, calendarState.resp)}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-xl p-8 shadow-lg border-2 border-emerald-400 dark:border-emerald-600">
            <CalendarDateRange
              onRangeChange={(pub, resp) => setCalendarState({ pub, resp })}
              defaultPubRange={calendarState.pub}
              defaultRespRange={calendarState.resp}
            />
          </div>

          {/* Pros/Cons */}
          <div className="grid grid-cols-2 gap-4 ml-10">
            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">✅ Avantages</h4>
              <ul className="text-xs text-green-700 dark:text-green-400 space-y-1">
                <li>• Dates concrètes (pas seulement relatives)</li>
                <li>• Granularité jour/semaine/mois</li>
                <li>• Vue calendrier intuitive</li>
                <li>• Nom des jours visible</li>
                <li>• Organisation claire par type</li>
                <li>• Parfait pour dates précises</li>
              </ul>
            </div>
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">❌ Inconvénients</h4>
              <ul className="text-xs text-red-700 dark:text-red-400 space-y-1">
                <li>• Prend de l'espace horizontal (~1000px)</li>
                <li>• Beaucoup de boutons à afficher</li>
                <li>• Peut être écrasant visuellement</li>
                <li>• Difficile sur petit écran</li>
                <li>• Dates absolues changent chaque jour</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Proposal 5: Compact Date Selector */}
        <section className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-8 h-8 bg-indigo-500 text-white rounded-full text-sm font-bold">
                  5
                </span>
                Compact Date Selector
                <span className="ml-2 px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold rounded-full">
                  MINIMALISTE
                </span>
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 ml-10">
                Sélecteurs par grille extraits du dropdown de la Proposition 2
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs font-mono text-neutral-500">Implementation: 2-3h</div>
              <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                {formatRange(compactState.pub, compactState.resp)}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-800 rounded-xl p-8 shadow-lg border-2 border-indigo-400 dark:border-indigo-600">
            <CompactDateSelector
              onRangeChange={(pub, resp) => setCompactState({ pub, resp })}
              defaultPubRange={compactState.pub}
              defaultRespRange={compactState.resp}
            />
          </div>

          {/* Pros/Cons */}
          <div className="grid grid-cols-2 gap-4 ml-10">
            <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">✅ Avantages</h4>
              <ul className="text-xs text-green-700 dark:text-green-400 space-y-1">
                <li>• Extrêmement simple et épuré</li>
                <li>• Implémentation ultra-rapide (2-3h)</li>
                <li>• Grille 3x2 claire et organisée</li>
                <li>• Options relatives communes</li>
                <li>• Compact (~180px de hauteur)</li>
                <li>• Parfait pour mobile</li>
              </ul>
            </div>
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">❌ Inconvénients</h4>
              <ul className="text-xs text-red-700 dark:text-red-400 space-y-1">
                <li>• Pas de visualisation temporelle</li>
                <li>• Options limitées à 6 par section</li>
                <li>• Pas de presets rapides</li>
                <li>• Moins moderne visuellement</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6">Tableau Comparatif</h2>
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-lg border border-neutral-200 dark:border-neutral-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-neutral-100 dark:bg-neutral-900">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-neutral-700 dark:text-neutral-300">Aspect</th>
                  <th className="px-6 py-3 text-center font-semibold text-neutral-700 dark:text-neutral-300">Proposal 1</th>
                  <th className="px-6 py-3 text-center font-semibold text-neutral-700 dark:text-neutral-300">Proposal 2 ⭐</th>
                  <th className="px-6 py-3 text-center font-semibold text-neutral-700 dark:text-neutral-300">Proposal 3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                <tr>
                  <td className="px-6 py-3 text-neutral-700 dark:text-neutral-300">Espace vertical</td>
                  <td className="px-6 py-3 text-center text-neutral-600 dark:text-neutral-400">~240px</td>
                  <td className="px-6 py-3 text-center text-green-600 dark:text-green-400 font-semibold">~80px</td>
                  <td className="px-6 py-3 text-center text-neutral-600 dark:text-neutral-400">~160px</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 text-neutral-700 dark:text-neutral-300">Temps d'implémentation</td>
                  <td className="px-6 py-3 text-center text-neutral-600 dark:text-neutral-400">6-8h</td>
                  <td className="px-6 py-3 text-center text-green-600 dark:text-green-400 font-semibold">4-6h</td>
                  <td className="px-6 py-3 text-center text-orange-600 dark:text-orange-400">12-16h</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 text-neutral-700 dark:text-neutral-300">Attrait visuel</td>
                  <td className="px-6 py-3 text-center">⭐⭐⭐</td>
                  <td className="px-6 py-3 text-center">⭐⭐⭐⭐</td>
                  <td className="px-6 py-3 text-center">⭐⭐⭐⭐⭐</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 text-neutral-700 dark:text-neutral-300">Facilité d'utilisation</td>
                  <td className="px-6 py-3 text-center">⭐⭐⭐⭐</td>
                  <td className="px-6 py-3 text-center text-green-600 font-semibold">⭐⭐⭐⭐⭐</td>
                  <td className="px-6 py-3 text-center">⭐⭐⭐⭐</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 text-neutral-700 dark:text-neutral-300">Mobile-friendly</td>
                  <td className="px-6 py-3 text-center">⭐⭐⭐</td>
                  <td className="px-6 py-3 text-center text-green-600 font-semibold">⭐⭐⭐⭐⭐</td>
                  <td className="px-6 py-3 text-center">⭐⭐⭐</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 text-neutral-700 dark:text-neutral-300">Innovation</td>
                  <td className="px-6 py-3 text-center">⭐⭐</td>
                  <td className="px-6 py-3 text-center">⭐⭐⭐</td>
                  <td className="px-6 py-3 text-center text-purple-600 font-semibold">⭐⭐⭐⭐⭐</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Recommendation */}
        <section className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-8 text-white shadow-xl">
          <h2 className="text-2xl font-bold mb-4">💡 Recommandation</h2>
          <div className="space-y-4 text-white/90">
            <p className="text-lg">
              <strong>Démarrer avec Proposal 2</strong> pour un ROI rapide (4-6h), le plus petit footprint, et la meilleure expérience mobile.
            </p>
            <p>
              <strong>Considérer Proposal 3 pour v2</strong> si le filtrage temporel devient une fonctionnalité clé et que vous avez 12-16h pour l'implémentation complète.
            </p>
            <p>
              <strong>Approche hybride:</strong> Commencez avec #2, puis ajoutez #3 comme mode "Timeline" avancé avec un toggle.
            </p>
          </div>
        </section>

        {/* Back Button */}
        <div className="text-center pt-8">
          <a
            href="#"
            className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors font-semibold"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Retour à l'application
          </a>
        </div>
      </div>
    </div>
  );
}
