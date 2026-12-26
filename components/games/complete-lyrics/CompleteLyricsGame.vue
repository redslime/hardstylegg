<script setup lang="ts">
import {GameState} from "~/types/models";
import {computed, reactive, watch} from 'vue'
import type {CompleteLyricsContainer} from "~/types/gameModels";
import {FlatTrack} from "~/types/content";
import TrackListenButton from "~/components/TrackListenButton.vue";

const { $gameRegistry } = useNuxtApp();
const gameDef = $gameRegistry.CompleteLyricsDef

// Discriminated union for line parts to enable safe narrowing in the template
interface LinePartInput { isInput: true; name: string }
interface LinePartText { isInput: false; text: string }
type LinePart = LinePartInput | LinePartText

const emit = defineEmits<{ onFinish: [state: GameState] }>()
const props = defineProps<{
  state: GameState,
  position: number,
  container: CompleteLyricsContainer
}>()

const state = computed(() => props.state)
const finished = computed(() => state.value == GameState.SUCCEEDED || state.value == GameState.FAILED)
const track = computed<FlatTrack>(() => FlatTrack.fromJson(props.container.track))
const text = computed(() => props.container.text)
const currentIndex = inject<number>('currentIndex')

const lines = computed(() => {
  return text.value.split('\n').map(lineText => {
    const regex = /\[\[(.+?)\]\]/g
    const parts: LinePart[] = []
    let lastIndex = 0
    let match
    let index = 0

    while ((match = regex.exec(lineText)) !== null) {
      const [full, name] = match

      if (match.index > lastIndex) {
        parts.push({isInput: false, text: lineText.slice(lastIndex, match.index)})
      }

      const key = name!!.trim() || `input_${index}`

      if (!(key in answers)) {
        answers[key] = ''
      }

      parts.push({
        isInput: true,
        name: key
      })

      lastIndex = regex.lastIndex
      index++
    }

    if (lastIndex < lineText.length) {
      parts.push({isInput: false, text: lineText.slice(lastIndex)})
    }

    return {parts}
  })
})

const answers = reactive<Record<string, string>>({})
watch(answers, (newAnswers) => {
  const allCorrect = Object.entries(newAnswers)
      .every(([correct, given]) => (given || "").toLowerCase().trim() === correct.toLowerCase())

  if(allCorrect) {
    emit("onFinish", GameState.SUCCEEDED)
  }
}, { deep: true })
</script>

<template>
  <GameTitle :gameDef="gameDef" :container="props.container" />

  <div class="flex flex-col items-center">
    <div class="bg-base-300 p-3 text-center whitespace-pre-wrap rounded-lg">
      <div class="flex flex-row bg-base-100 rounded-t-md shadow-md relative -m-3">
        <img
            :src="track.getImageUrl()"
            alt="Track artwork"
            class="max-h-80 w-25 rounded-tl-md object-cover"
        />

        <div class="flex flex-col p-4 justify-center text-left bg-base-100 rounded-t-md">
          <p class="text-xl font-semibold text-balance">{{ track.title }}</p>
          <p class="opacity-80 text-sm">{{ track.getArtistsString() }}</p>
        </div>
      </div>

      <div class="space-y-2 mt-6">
        <template v-for="(line, lineIndex) in lines" :key="lineIndex">
          <p>
            <template v-for="(part, i) in line.parts" :key="i">
              <template v-if="!part.isInput">
                <span>{{ part.text }}</span>
              </template>

              <template v-else>
              <span v-if="finished || (answers[part.name]?.toLowerCase().trim() === part.name.toLowerCase())" class="font-bold"
                    :class="{
                  'text-success/80': answers[part.name]?.toLowerCase().trim() === part.name.toLowerCase(),
                  'text-error/80': answers[part.name]?.toLowerCase().trim() !== part.name.toLowerCase()
                }">
                {{ part.name }}
              </span>
                <input
                    v-else
                    v-model="answers[part.name]"
                    class="input input-xs"
                    :style="{ width: `${Math.max(3, 4 + part.name.length)}ch` }"
                />
              </template>
            </template>

          </p>
        </template>
      </div>
    </div>

    <div class="mt-4" v-if="finished && currentIndex === props.position">
      <TrackListenButton :track="track" />
    </div>
  </div>
</template>

<style scoped>

</style>