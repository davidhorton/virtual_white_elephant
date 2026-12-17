<template>
  <div class="game-menu" ref="root">
    <b-button class="gear-button" size="sm" variant="light" aria-label="Menu" @click="open = !open">
      <font-awesome-icon icon="gear" />
    </b-button>
    <b-list-group v-if="open" class="menu-list shadow">
      <b-list-group-item button :disabled="!undoState.available" @click="onUndo">
        Undo last steal
        <div v-if="undoState.available" class="undo-description">{{ undoState.description }}</div>
      </b-list-group-item>
      <b-list-group-item button @click="onNewGame">Start a new game</b-list-group-item>
    </b-list-group>
  </div>
</template>

<script>
  import { useModal } from 'bootstrap-vue-next/composables/useModal'
  import { clearGame } from '../gameStorage.js'
  import { undoState } from '../undoState.js'

  export default {
    name: "GameMenu",
    setup() {
      return { modal: useModal(), undoState };
    },
    data() {
      return { open: false };
    },
    methods: {
      onUndo() {
        this.open = false;
        undoState.undo();
      },
      onNewGame() {
        this.open = false;
        this.modal.create({
          body: "Start a new game? The current game's progress will be lost.",
          okTitle: "Start over",
          cancelTitle: "Cancel",
          centered: true,
        })
          .show()
          .then(event => {
            if (event.ok === true) {
              clearGame();
              window.location.reload();
            }
          })
          .catch(err => console.log("new game dialog failed: " + err));
      },
      onDocumentClick(event) {
        if (this.open && !this.$refs.root.contains(event.target)) {
          this.open = false;
        }
      },
    },
    mounted() {
      document.addEventListener('click', this.onDocumentClick);
    },
    beforeUnmount() {
      document.removeEventListener('click', this.onDocumentClick);
    },
  }
</script>

<style scoped>
  .game-menu {
    position: fixed;
    top: 8px;
    right: 8px;
    z-index: 1000000000;
  }
  .gear-button {
    opacity: 0.6;
  }
  .gear-button:hover {
    opacity: 1;
  }
  .menu-list {
    position: absolute;
    right: 0;
    margin-top: 4px;
    width: 280px;
  }
  .undo-description {
    font-size: 0.8em;
    opacity: 0.8;
  }
</style>
