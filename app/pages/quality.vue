<template>
  <div class="px-6 pt-10 pb-24">
    <div class="container mx-auto max-w-4xl">
      <Breadcrumb :items="[{ label: 'Quality', path: '/quality' }]" />

      <header class="mt-10 max-w-2xl">
        <h1 class="text-4xl font-bold tracking-[-0.035em] text-balance text-white sm:text-5xl">
          Quality
        </h1>
        <p class="mt-4 text-lg text-gray-400">
          Where the moonbase could use a hand, most useful first. Everything here comes from the
          <NuxtLink
            to="/modules"
            class="text-indigo-300 underline underline-offset-4 hover:text-indigo-200"
          >module index</NuxtLink>, so it changes as modules land.
        </p>
      </header>

      <p
        v-if="!quality.total"
        class="mt-12 text-gray-400"
      >
        The module index isn't available right now, so there's nothing to show yet.
      </p>

      <template v-else>
        <!-- The team's figures -->
        <dl class="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2">
          <div
            v-for="figure in figures"
            :key="figure.label"
            class="bg-gray-950 p-5"
          >
            <dt class="text-sm text-gray-450">
              {{ figure.label }}
            </dt>
            <dd class="mt-1 text-3xl font-semibold text-white tabular-nums">
              {{ figure.value }}
            </dd>
            <dd
              v-if="figure.note"
              class="mt-1 text-sm text-gray-400"
            >
              {{ figure.note }}
            </dd>
          </div>
        </dl>

        <!-- The ranked list -->
        <section
          class="mt-16"
          aria-labelledby="fix-next"
        >
          <h2
            id="fix-next"
            class="text-2xl font-semibold text-white"
          >
            Fix next
          </h2>
          <p class="mt-2 max-w-2xl text-gray-400">
            The job of each kind that would reach the most modules, then the next of each, and so on.
            Reach is how many modules depend on it, or for a crater module, how many live modules still
            require it. Core comes first when two tie. Missing optional extras are left out, as they
            don't stop an install.
          </p>
          <ol class="mt-6 divide-y divide-white/10 border-y border-white/10">
            <li
              v-for="(item, position) in quality.next"
              :key="`${item.kind}:${item.module}`"
              class="flex gap-4 py-4"
            >
              <span class="w-6 shrink-0 text-right text-gray-450 tabular-nums">{{ position + 1 }}</span>
              <QualityRow :item="item" />
            </li>
          </ol>
        </section>

        <!-- Everything, by kind -->
        <section
          class="mt-16"
          aria-labelledby="by-kind"
        >
          <h2
            id="by-kind"
            class="text-2xl font-semibold text-white"
          >
            By kind of job
          </h2>
          <div class="mt-6 space-y-4">
            <details
              v-for="group in groupsShown"
              :key="group.kind"
              class="rounded-xl border border-white/10 bg-gray-900/40 p-5"
            >
              <summary class="cursor-pointer">
                <span class="font-medium text-white">{{ kindInfo[group.kind].title }}</span>
                <span class="text-gray-450"> · {{ modulesText(group.count) }}</span>
                <span class="mt-1 block text-sm text-gray-400">{{ kindInfo[group.kind].job }}</span>
              </summary>
              <p
                v-if="group.count > group.items.length"
                class="mt-4 text-sm text-gray-450"
              >
                The {{ group.items.length }} a fix would reach furthest.
              </p>
              <ul class="mt-4 divide-y divide-white/10">
                <li
                  v-for="item in group.items"
                  :key="item.module"
                  class="py-3"
                >
                  <QualityRow :item="item" />
                </li>
              </ul>
            </details>
          </div>
        </section>
      </template>

      <!-- What Repology adds -->
      <section
        class="mt-16"
        aria-labelledby="coming-soon"
      >
        <h2
          id="coming-soon"
          class="text-2xl font-semibold text-white"
        >
          Coming after the relaunch
        </h2>
        <p class="mt-2 max-w-2xl text-gray-400">
          Once Lunar is listed on Repology, which compares package versions across hundreds of
          distributions, this page can add the modules that are out of date, those that may have known
          security problems, and the download and homepage links that have stopped working. Those
          figures come from outside the moonbase, so they need Repology's view rather than guesses here.
        </p>
      </section>

      <p
        v-if="quality.generatedAt"
        class="mt-16 text-sm text-gray-450"
      >
        From the module index of {{ formatDateTime(quality.generatedAt) }}.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MoonbaseQuality } from '#shared/types/moonbase-index'

usePageSeo({
  title: 'Quality',
  description: 'Where the Lunar Linux moonbase could use a hand, ranked by how many modules each fix would reach.'
})

const { data } = await useFetch<MoonbaseQuality>('/api/moonbase/quality', { key: 'moonbase-quality' })
const quality = computed<MoonbaseQuality>(() => data.value ?? {
  generatedAt: null,
  total: 0,
  recentBumps: { count: 0, people: 0, days: 30 },
  next: [],
  groups: []
})

const count = (n: number) => n.toLocaleString('en-US')
const modulesText = (n: number) => `${count(n)} ${n === 1 ? 'module' : 'modules'}`
const groupCount = (kind: string) => quality.value.groups.find(group => group.kind === kind)?.count ?? 0

const figures = computed(() => {
  const { recentBumps } = quality.value
  return [
    { label: 'Modules in the moonbase', value: count(quality.value.total) },
    {
      label: `Version bumps in the last ${recentBumps.days} days`,
      value: count(recentBumps.count),
      note: `by ${recentBumps.people} ${recentBumps.people === 1 ? 'person' : 'people'}`
    },
    { label: 'Crater modules live modules still need', value: count(groupCount('crater-needed')) },
    { label: 'Modules that can\'t be installed', value: count(groupCount('missing-dependency')) }
  ]
})

const groupsShown = computed(() => quality.value.groups.filter(group => group.count))
</script>
