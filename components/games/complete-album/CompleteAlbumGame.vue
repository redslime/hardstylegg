<script setup lang="ts">
import {GameState} from "~/types/models";
import type {CompleteAlbumContainer, CompleteAlbumItem} from "~/types/gameModels";
import {countItem} from "~/utils/game";
import {FlatAlbum} from "~/types/content";
import {computed} from "vue";

const { $gameRegistry } = useNuxtApp();
const gameDef = $gameRegistry.CompleteAlbumDef
const emit = defineEmits<{ onFinish: [state: GameState] }>()
const props = defineProps<{
  state: GameState,
  position: number,
  container: CompleteAlbumContainer
}>()

const state = computed(() => props.state)
const finished = computed(() => state.value == GameState.SUCCEEDED || state.value == GameState.FAILED)
const items = computed(() => props.container.items)
const album = computed<FlatAlbum>(() => FlatAlbum.fromJson(props.container.album))
const title = computed(() => album.value.getDisplayName())
const currentIndex = inject<number>('currentIndex')

const validateGuess = (item: CompleteAlbumItem) => {
  if (!item.guess) {
    item.correct = null
    return
  }

  item.correct = item.guess.trim().toLowerCase() === item.name.trim().toLowerCase()

  if(item.correct) {
    countItem(item.id, item.correct)
  }

  if(items.value.filter(i => i.hidden === true).length === items.value.filter(i => i.correct === true).length) {
    emit('onFinish', GameState.SUCCEEDED)
  }
}
</script>

<template>
  <GameTitle :gameDef="gameDef" :container="props.container" />

  <div class="flex flex-col bg-base-100 rounded-box shadow-md">
    <div class="bg-base-300 p-3 text-center whitespace-pre-wrap rounded-lg">
      <div class="flex flex-row bg-base-100 rounded-t-md shadow-md relative -m-3">
        <img
            :src="album.getImageUrl()"
            alt="Track artwork"
            class="max-h-80 w-25 rounded-tl-md object-cover"
        />

        <div class="flex flex-col p-4 justify-center text-left bg-base-100 rounded-t-md">
          <p class="text-xl font-semibold text-balance">{{ album.title }}</p>
          <p class="opacity-80 text-sm">{{ album.getArtistsString() }}</p>
        </div>
      </div>
    </div>

    <div class="flex justify-center mt-2">
      <ul class="list divide-y divide-base-300">
        <li
            v-for="(item, index) in items"
            :key="item.name"
            class="flex items-center gap-3 py-2 px-3"
        >
          <div class="text-xl tabular-nums font-mono w-6"
               :class="{
            'opacity-30': !item.hidden || (!finished && !item.correct),
            'text-error': finished && !item.correct && item.hidden,
            'text-success': item.correct
          }">
            {{ index + 1 }}
          </div>

          <div class="flex-1">
            <div class="font-semibold flex items-center gap-2">
              <template v-if="!finished && item.hidden && !item.correct">
                <input
                    v-model="item.guess"
                    type="text"
                    class="input input-xs w-full"
                    @input="validateGuess(item)"
                    :class="{'input-error': item.correct === false}"
                />
              </template>

              <template v-else>
                {{ item.name }}
              </template>
            </div>

            <div class="text-xs opacity-60">{{ item.artist }}</div>
          </div>
        </li>
      </ul>
    </div>
  </div>

  <div class="mt-4 text-center" v-if="finished && props.container.album && currentIndex === props.position">
    <TrackListenButton :track="album" />
  </div>
</template>


<style scoped>

</style>