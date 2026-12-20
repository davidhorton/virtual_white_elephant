<!--suppress HtmlUnknownTarget -->
<template>
  <div>
    <!--Opening gift transitions-->
    <transition v-on:enter="enterBigGift" v-bind:css="false">
      <img v-if="showBigGift" class="big-gift" v-bind:src="assetUrl('gift_' + justOpenedGift.color + '.png')" alt="big gift">
    </transition>
    <transition v-on:enter="enterBigGiftVideo" v-bind:css="false">
      <img v-if="showBigGift" class="big-gift-video" v-bind:src="titleBlackImage" alt="big gift">
    </transition>
    <transition v-on:enter="enterAfterGiftButton" v-bind:css="false">
      <b-button v-if="showBigGift" @click="onContinueAfterGift" id="continue-after-gift-button" size="lg" variant="primary">Continue -></b-button>
    </transition>
    <transition v-on:enter="enterAfterGiftButton" v-bind:css="false">
      <b-button v-if="showBigGift" @click="copyUrl" id="copy-url-button" size="sm" variant="primary">Copy URL</b-button>
    </transition>
    <transition v-on:enter="enterAfterGiftVideo" v-bind:css="false">
      <video v-if="showBigGift" id="gift-video" ref="giftVideo" @ended="onGiftVideoEnded">
        <source v-bind:src="giftVideoUrl(currentGiftVideoName)" type="video/mp4">
      </video>
    </transition>

    <!--Stealing stuff transitions-->
    <transition v-on:enter="enterStealBorder" v-bind:css="false">
      <img v-if="showStealEventText" class="big-gift" v-bind:src="stealBorderImage" alt="big gift">
    </transition>
    <transition v-on:enter="enterStealOtherStuff" v-bind:css="false">
      <h1 class="steal-event-text" v-if="showStealEventText">{{stealEventText}}</h1>
    </transition>
    <transition v-on:enter="enterStealOtherStuff" v-bind:css="false">
      <b-button v-if="showStealEventText" @click="onContinueAfterSteal" id="steal-event-continue-button" variant="error">Continue -></b-button>
    </transition>

    <!--Bonus gift wheel: shown after the steal message when the stealer earned a bonus-->
    <div v-if="bonusPending && !showStealEventText" class="bonus-overlay">
      <template v-if="bonusWinner && bonusResultVisible">
        <h1>{{bonusRecipient.name}} wins the {{bonusWinner.name}}!</h1>
        <h3>From {{bonusWinner.giver}}</h3>
        <img class="bonus-image" :src="bonusImageUrl(bonusWinner.image)" :alt="bonusWinner.name">
        <b-button @click="onContinueAfterBonus" size="lg" variant="primary">Continue -></b-button>
      </template>
      <template v-else>
        <h1>{{bonusRecipient.name}} gets a bonus gift! Spin the wheel!</h1>
        <FortuneWheel class="bonus-wheel" :prizes="bonusWheelPrizes" :useWeight="true" :canvas="bonusWheelCanvas" :duration="5000" :disabled="!!bonusWinner" @rotateEnd="onBonusSpinEnd" />
      </template>
    </div>

    <!--The "mom is not allowed to end the game" transitions-->
    <transition v-on:enter="enterProhibitedEndBorder" v-bind:css="false">
      <img v-if="showProhibitedEndEventText" class="big-gift" v-bind:src="stealBorderImage" alt="big gift">
    </transition>
    <transition v-on:enter="enterProhibitedEndOtherStuff" v-bind:css="false">
      <h1 class="steal-event-text" v-if="showProhibitedEndEventText">{{prohibitedEndEventText}}</h1>
    </transition>
    <transition v-on:enter="enterProhibitedEndOtherStuff" v-bind:css="false">
      <b-button v-if="showProhibitedEndEventText" @click="onContinueAfterProhibitedEndYup" id="prohibited-end-yup-button" variant="error">Yup!</b-button>
    </transition>
    <transition v-on:enter="enterProhibitedEndOtherStuff" v-bind:css="false">
      <b-button v-if="showProhibitedEndEventText" @click="onContinueAfterProhibitedEndNope" id="prohibited-end-nope-button" variant="error">Nope!</b-button>
    </transition>

    <div style="position: fixed; left: -1000px;">
      <label for="justOpenedGiftUrlInput"></label>
      <input ref="justOpenedGiftUrlRef" type="text" v-model="justOpenedGiftUrl" id="justOpenedGiftUrlInput">
    </div>

    <div v-if="!finished">
      <b-card bg-variant="light" class="shadow p-3 mb-5 rounded current-player-area">
        <h2>{{justStoleSomething ? currentPlayer.name + " got robbed! So now it's " + currentPlayer.name + "'s turn." : "It is " + currentPlayer.name + "'s turn!" }}</h2>
      </b-card>

      <b-container fluid style="margin: 30px 0 0 0; padding: 0 200px 0 200px;">
        <b-row>
          <b-col>
            <b-list-group>
              <b-list-group-item class="player-list-item" :class="{ player_list_item_bonus: player.bonusEligible}" v-for="player in playersColumn1" @click="()=>{stealFromPlayer(player)}" :key="player.id" button :active="player.selected">
                #{{player.order}} {{player.name}}
                <span class="player-gift-text">{{player.giftDesc}}</span>
              </b-list-group-item>
            </b-list-group>
          </b-col>
          <b-col>
            <b-list-group>
              <b-list-group-item class="player-list-item" :class="{ player_list_item_bonus: player.bonusEligible}" v-for="player in playersColumn2" @click="()=>{stealFromPlayer(player)}" :key="player.id" button :active="player.selected">
                #{{player.order}} {{player.name}}
                <span class="player-gift-text">{{player.giftDesc}}</span>
              </b-list-group-item>
            </b-list-group>
          </b-col>
          <b-col>
            <b-list-group>
              <b-list-group-item class="player-list-item" :class="{ player_list_item_bonus: player.bonusEligible}" v-for="player in playersColumn3" @click="()=>{stealFromPlayer(player)}" :key="player.id" button :active="player.selected">
                #{{player.order}} {{player.name}}
                <span class="player-gift-text">{{player.giftDesc}}</span>
              </b-list-group-item>
            </b-list-group>
          </b-col>
        </b-row>
      </b-container>

      <b-container fluid style="margin: 100px 0 0 0; padding: 0 100px 0 100px;">
        <b-row>
          <b-col v-for="gift in gifts" :key="gift.id" :style="{visibility: gift.opened ? 'hidden' : 'visible'}">
            <div class="gift-area" @click="()=>{onOpenGift(gift)}">
              <img v-if="gift.color !== ''" class="gift-image" v-bind:src="assetUrl('gift_' + gift.color + '.png')" alt="gift">
              <div class="gift-number">
                <p>{{gift.number}}</p>
              </div>
            </div>
          </b-col>
        </b-row>
      </b-container>
    </div>

    <div v-if="finished">
      <b-card bg-variant="light" class="shadow p-3 mb-5 rounded current-player-area">
        <h2>Game Over!</h2>
      </b-card>
      <b-container style="position: fixed; overflow: scroll; max-height: 1300px; width: 800px; margin-left: -400px; left: 50%; background: white">
        <h2 class="report-header">Distribution Report</h2>
        <b-table striped hover :items="gifts" :fields="distributionFields" v-model:sort-by="distributionSortBy"></b-table>
        <template v-if="bonusGifts.length">
          <h2 class="report-header">Bonus Gift Distributions</h2>
          <b-table striped hover :items="bonusGifts" :fields="bonusGiftFields"></b-table>
        </template>
        <h2 class="report-header">Most Popular Gifts</h2>
        <b-table striped hover :items="gifts" :fields="favoriteGiftsFields" v-model:sort-by="favoriteGiftsSortBy"></b-table>
        <h2 class="report-header">Biggest Stealers</h2>
        <b-table striped hover :items="players" :fields="biggestStealersFields" v-model:sort-by="biggestStealersSortBy"></b-table>
        <h2 class="report-header">Most Picked On</h2>
        <b-table striped hover :items="players" :fields="mostPickedOnFields" v-model:sort-by="mostPickedOnSortBy"></b-table>
        <h2 class="report-header">Slow Pokes</h2>
        <b-table striped hover :items="players" :fields="slowPokesFields" v-model:sort-by="slowPokesSortBy"></b-table>
      </b-container>
    </div>

    <div id="steal-counter-container" v-if="stealLimitInPlace">
      <h1>Steal Limit: {{stealLimitThisRound}}</h1>
      <h1>Steal Count: {{stealCountThisRound}}</h1>
    </div>
  </div>
</template>

<script>
  import Velocity from 'velocity-animate'
  import FortuneWheel from 'vue-fortune-wheel'
  import 'vue-fortune-wheel/style.css'
  import { useModal } from 'bootstrap-vue-next/composables/useModal'
  import { config } from "../gameDefinition.js";
  import { saveGame, loadGame } from "../gameStorage.js";
  import { undoState } from "../undoState.js";
  import { playGlitch, stopGlitch } from "../glitch.js";
  import stealSoundFile from '../assets/stealSound.mp3'
  import openGiftSoundFile from '../assets/openGiftSound.mp3'
  import thatsTheGameSound from '../assets/thatsTheGame.mp3'
  import goatScreamSound from '../assets/goat_scream.mp3'
  import titleBlackImage from '../assets/titleBlack.png'
  import stealBorderImage from '../assets/stealBorder.png'

  // Vite needs the directory to be a static part of the URL so it can bundle the files
  const assetUrl = name => new URL(`../assets/${name}`, import.meta.url).href;
  const giftVideoUrl = name => new URL(`../assets/giftvideos/${name}`, import.meta.url).href;
  const bonusImageUrl = name => new URL(`../assets/bonusgifts/${name}`, import.meta.url).href;

  const BONUS_WHEEL_COLORS = [
    '#e6194b', '#3cb44b', '#f5b800', '#4363d8', '#f58231', '#911eb4',
    '#0fb5c4', '#e83e8c', '#7cb518', '#6f42c1', '#fd7e14', '#20c997',
  ];

  // Goat scream timing: after the first scream, each gap is 50% shorter than the last, down to a floor of
  // one second. It then screams once a second for this long before stopping until the next turn starts.
  const GOAT_GAP_SHRINK_FACTOR = 0.5;
  const GOAT_MIN_GAP_SECONDS = 1;
  const GOAT_FAST_RATE_DURATION_SECONDS = 20;

  export default {
    name: "GameBoard",
    components: { FortuneWheel },
    setup() {
      return { modal: useModal() };
    },
    data() {
      return {
        finished: false,
        doingEndSwap: false,
        firstPlayerEndSwap: config.firstPlayerEndSwap,
        firstPlayerEndSwapStrict: config.firstPlayerEndSwapStrict,
        randomizeGiftPlacement: config.randomizeGiftPlacement,
        stealLimitStartFromEnd: config.stealLimitStartFromEnd,
        bonusGiftEligibleNumber: config.bonusGiftEligibleNumber,
        firstPlayerWasStolenFrom: false,
        showGiftVideo: false,
        showBigGift: false,
        playingAfterGlitchVideo: false, // not saved; true once the glitch is over and the gift's 2nd video has replaced the 1st
        justOpenedGift: {},
        justStoleSomething: false,
        justStolenGiftID: 0,
        showStealEventText: false,
        stealEventText: '',
        showProhibitedEndEventText: false,
        prohibitedEndEventText: '',
        lastGift: {},
        endOverride: false,
        awaitingEndSwapDecision: false,
        undoSnapshot: null, // state just before the most recent steal; in memory only, never saved
        currentPlayer: {},
        lastTurnStartTime: 0,
        goatScreamTimer: null, // not saved; the countdown restarts whenever a turn does
        goatScreamAudios: [],
        openedGiftCount: 0,
        players: config.players,
        gifts: config.gifts,
        bonusGifts: config.bonusGifts || [],
        bonusRecipientId: 0, // the stealer who earned a bonus gift that hasn't been resolved yet (0 = none)
        bonusWinnerId: 0, // the bonus gift the wheel landed on, until the player clicks Continue
        bonusResultVisible: false, // not saved; lets the wheel stay on screen for a moment after it stops
        bonusWheelCanvas: { radius: 250, textRadius: 170, textLength: 10, fontSize: 22, lineHeight: 24, borderWidth: 8, borderColor: '#584b43', btnWidth: 110 },
        playersColumn1: [],
        playersColumn2: [],
        playersColumn3: [],
        distributionFields: [],
        bonusGiftFields: [],
        favoriteGiftsFields: [],
        biggestStealersFields: [],
        mostPickedOnFields: [],
        slowPokesFields: [],
        stealLimitInPlace: false,
        stealLimitThisRound: config.stealLimitStartingValue,
        stealCountThisRound: 0,
        titleBlackImage,
        stealBorderImage,
        distributionSortBy: [{ key: 'giver', order: 'desc' }],
        favoriteGiftsSortBy: [{ key: 'stolenCount', order: 'desc' }],
        biggestStealersSortBy: [{ key: 'stealInitiatorCount', order: 'desc' }],
        mostPickedOnSortBy: [{ key: 'stolenFromCount', order: 'desc' }],
        slowPokesSortBy: [{ key: 'timeSpentMilliseconds', order: 'desc' }],
      };
    },
    computed: {
      currentGiftVideoName() {
        return this.playingAfterGlitchVideo ? this.justOpenedGift.afterGlitchVideoName : this.justOpenedGift.videoName;
      },
      justOpenedGiftUrl() {
        return this.justOpenedGift.description + ": " + this.justOpenedGift.url
      },
      bonusPending() {
        return this.bonusRecipientId !== 0;
      },
      // The id of the player who is currently making up their mind, or 0 when nobody is (an announcement,
      // gift reveal, vote, bonus wheel, or the end of the game is on screen). Changes whenever a new decision starts.
      decidingPlayerId() {
        const busy = this.finished || this.showBigGift || this.showStealEventText || this.bonusPending ||
          this.showProhibitedEndEventText || this.awaitingEndSwapDecision;
        return busy || !this.currentPlayer ? 0 : (this.currentPlayer.id || 0);
      },
      bonusRecipient() {
        return this.players.find(p => p.id === this.bonusRecipientId);
      },
      bonusGiftsRemaining() {
        return this.bonusGifts.filter(g => !g.recipient).length;
      },
      bonusWinner() {
        return this.bonusGifts.find(g => g.id === this.bonusWinnerId);
      },
      // Gifts not yet awarded, each with an equal chance (weight 1). The winner stays in the list after it is
      // awarded so the wheel doesn't redraw itself while it is still on screen.
      bonusWheelPrizes() {
        const available = this.bonusGifts.filter(g => !g.recipient || g.id === this.bonusWinnerId);
        return available.map((g, i) => ({
          id: g.id,
          name: String(i + 1), // numbered, not named, so nobody sees what the bonus gifts are before they're awarded
          value: String(i + 1),
          bgColor: i === available.length - 1 && i % BONUS_WHEEL_COLORS.length === 0 && i > 0 ? BONUS_WHEEL_COLORS[5] : BONUS_WHEEL_COLORS[i % BONUS_WHEEL_COLORS.length],
          color: '#ffffff',
          weight: 1,
        }));
      },
      // Everything needed to resume the game after a page reload. Purely cosmetic state
      // (animations, report table fields, columns) is rebuilt on restore instead.
      snapshot() {
        return {
          players: this.players,
          gifts: this.gifts,
          bonusGifts: this.bonusGifts,
          bonusRecipientId: this.bonusRecipientId,
          bonusWinnerId: this.bonusWinnerId,
          currentPlayerId: this.currentPlayer.id,
          justOpenedGiftId: this.justOpenedGift.id,
          showBigGift: this.showBigGift,
          showStealEventText: this.showStealEventText,
          awaitingEndSwapDecision: this.awaitingEndSwapDecision,
          finished: this.finished,
          doingEndSwap: this.doingEndSwap,
          endOverride: this.endOverride,
          firstPlayerWasStolenFrom: this.firstPlayerWasStolenFrom,
          justStoleSomething: this.justStoleSomething,
          justStolenGiftID: this.justStolenGiftID,
          openedGiftCount: this.openedGiftCount,
          stealLimitInPlace: this.stealLimitInPlace,
          stealLimitThisRound: this.stealLimitThisRound,
          stealCountThisRound: this.stealCountThisRound,
        };
      },
    },
    watch: {
      decidingPlayerId(playerId) {
        this.stopGoatScreams();
        if (playerId) {
          this.startGoatScreams();
        }
      },
      undoSnapshot(snapshot) {
        undoState.available = snapshot !== null;
        undoState.description = snapshot ? snapshot.description : '';
      },
      snapshot: {
        deep: true,
        handler(state) {
          if (state.currentPlayerId) { // not set up yet
            saveGame(state);
          }
        },
      },
    },
    methods: {
      assetUrl,
      giftVideoUrl,
      bonusImageUrl,
      findPlayerByOrder(order) {
        for (let i = 0; i < this.players.length; i++) {
          const player = this.players[i];
          if (player.order === order) {
            return player;
          }
        }
      },
      startGoatScreams() {
        const firstScreamSeconds = config.goatScreamAfterSeconds;
        if (!(firstScreamSeconds > 0)) {
          return; // feature not configured
        }
        let fastRateStartedAt = null; // when the screaming reached its once-a-second pace
        const scheduleScream = (waitSeconds) => {
          this.goatScreamTimer = setTimeout(() => {
            if (fastRateStartedAt !== null && Date.now() - fastRateStartedAt >= GOAT_FAST_RATE_DURATION_SECONDS * 1000) {
              this.goatScreamTimer = null;
              return;
            }
            const audio = new Audio(goatScreamSound);
            this.goatScreamAudios.push(audio);
            audio.addEventListener('ended', () => {
              this.goatScreamAudios = this.goatScreamAudios.filter(a => a !== audio);
            });
            audio.play().catch(() => {}); // the browser may block playback until the page has been interacted with
            const nextWaitSeconds = Math.max(waitSeconds * GOAT_GAP_SHRINK_FACTOR, GOAT_MIN_GAP_SECONDS);
            if (nextWaitSeconds === GOAT_MIN_GAP_SECONDS && fastRateStartedAt === null) {
              fastRateStartedAt = Date.now();
            }
            scheduleScream(nextWaitSeconds);
          }, waitSeconds * 1000);
        };
        scheduleScream(firstScreamSeconds);
      },
      stopGoatScreams() {
        clearTimeout(this.goatScreamTimer);
        this.goatScreamTimer = null;
        this.goatScreamAudios.forEach(audio => audio.pause());
        this.goatScreamAudios = [];
      },
      registerPlayerTime() {
        this.currentPlayer.timeSpentMilliseconds += (new Date().getTime() - this.lastTurnStartTime);
      },
      restartTurnTime() {
        this.lastTurnStartTime = new Date().getTime();
      },
      onOpenGift(gift) {
        if (!this.endOverride && this.openedGiftCount + 1 >= this.gifts.length && this.currentPlayer.isProhibitedFromEnding) {
          this.prohibitedEndEventText =  "Time for a vote! Is " + this.currentPlayer.name + " allowed to end the game?";
          this.showProhibitedEndEventText = true;
          this.lastGift = gift;
          setTimeout(() => {
            const audio = new Audio(stealSoundFile);
            audio.play();
          }, 300);
          return;
        }

        this.undoSnapshot = null; // opening a gift can't be undone, and neither can anything before it
        this.openedGiftCount++;
        if (this.gifts.length - this.openedGiftCount <= this.stealLimitStartFromEnd) {
          this.stealLimitInPlace = true;
          this.stealLimitThisRound++;
        }
        if (this.openedGiftCount >= (this.gifts.length - 1)) { //don't have a limit in the last round - for chaos!
          this.stealLimitInPlace = false;
        }

        this.currentPlayer.roundLastOpened = this.openedGiftCount;
        for (let i = 0; i < this.players.length; i++) {
          const aPlayer = this.players[i];
          aPlayer.bonusEligible = this.bonusGiftsRemaining > 0 && aPlayer.roundLastOpened > 0 && aPlayer.stolenFromCount === 0 && ((this.openedGiftCount - this.bonusGiftEligibleNumber) >= aPlayer.roundLastOpened);
        }

        this.stealCountThisRound = 0;
        this.registerPlayerTime();
        this.justOpenedGift = gift;
        this.playingAfterGlitchVideo = false;
        this.showBigGift = true;
        gift.opened = true;
        this.currentPlayer.selected = true;
        setTimeout(() => {
          const audio = new Audio(openGiftSoundFile);
          audio.play();
        }, 300);
      },
      onContinueAfterProhibitedEndYup() {
        this.showProhibitedEndEventText = false;
        this.endOverride = true;
        this.onOpenGift(this.lastGift);
      },
      onContinueAfterProhibitedEndNope() {
        this.showProhibitedEndEventText = false;
      },
      stealFromPlayer(playerGettingRobbed) {
        if (!this.doingEndSwap && (playerGettingRobbed.giftID <= 0 || this.justStolenGiftID === playerGettingRobbed.giftID)) {
          return;
        }

        if (this.stealLimitInPlace && this.stealCountThisRound >= this.stealLimitThisRound) {
          return;
        }

        // The final end-swap steal ends the game, so it can't be undone
        this.undoSnapshot = this.doingEndSwap ? null : this.captureUndoSnapshot();
        this.registerPlayerTime();

        if (playerGettingRobbed.order === 1) {
          this.firstPlayerWasStolenFrom = true;
        }

        const getsABonus = playerGettingRobbed.bonusEligible;
        playerGettingRobbed.bonusEligible = false;
        this.bonusRecipientId = getsABonus ? this.currentPlayer.id : 0; // the stealer gets it; the wheel appears once the steal message is dismissed
        this.stealCountThisRound++;
        this.stealEventText = this.currentPlayer.name + " stole the \"" + playerGettingRobbed.giftDesc + "\" from " + playerGettingRobbed.name + "!" + (getsABonus ? " Plus a bonus!": "");
        if (this.undoSnapshot) {
          this.undoSnapshot.description = this.stealEventText;
        }
        this.justStoleSomething = true;
        this.justStolenGiftID = playerGettingRobbed.giftID;
        this.currentPlayer.selected = true;
        const oldCurrentPlayerGiftID = this.currentPlayer.giftID;
        const oldCurrentPlayerGiftDesc = this.currentPlayer.giftDesc;
        this.currentPlayer.giftID = playerGettingRobbed.giftID;
        this.currentPlayer.giftDesc = playerGettingRobbed.giftDesc;
        this.currentPlayer.stealInitiatorCount++;
        const gift = this.findGiftByID(playerGettingRobbed.giftID);
        if (gift) {
          gift.stolenCount++;
        }

        if (this.doingEndSwap) {
          playerGettingRobbed.stolenFromCount++;
          playerGettingRobbed.giftID = oldCurrentPlayerGiftID;
          playerGettingRobbed.giftDesc = oldCurrentPlayerGiftDesc;
        }
        else {
          playerGettingRobbed.stolenFromCount++;
          playerGettingRobbed.giftID = 0;
          playerGettingRobbed.giftDesc = '';
        }
        this.currentPlayer = playerGettingRobbed;
        this.showStealEventText = true;
        setTimeout(() => {
          const audio = new Audio(stealSoundFile);
          audio.play();
        }, 300);
      },
      captureUndoSnapshot() {
        return {
          description: '',
          players: JSON.parse(JSON.stringify(this.players)),
          gifts: JSON.parse(JSON.stringify(this.gifts)),
          bonusGifts: JSON.parse(JSON.stringify(this.bonusGifts)),
          currentPlayerId: this.currentPlayer.id,
          justStoleSomething: this.justStoleSomething,
          justStolenGiftID: this.justStolenGiftID,
          stealCountThisRound: this.stealCountThisRound,
          firstPlayerWasStolenFrom: this.firstPlayerWasStolenFrom,
          lastTurnStartTime: this.lastTurnStartTime,
        };
      },
      undoLastSteal() {
        const saved = this.undoSnapshot;
        if (!saved) {
          return;
        }
        // Copy values back into the existing objects (rather than replacing them) so the columns keep working
        saved.players.forEach(savedPlayer => Object.assign(this.players.find(p => p.id === savedPlayer.id), savedPlayer));
        saved.gifts.forEach(savedGift => Object.assign(this.gifts.find(g => g.id === savedGift.id), savedGift));
        saved.bonusGifts.forEach(savedGift => Object.assign(this.bonusGifts.find(g => g.id === savedGift.id), savedGift));
        this.bonusRecipientId = 0; // a bonus won from the undone steal is taken back too
        this.bonusWinnerId = 0;
        this.currentPlayer = this.players.find(p => p.id === saved.currentPlayerId);
        this.justStoleSomething = saved.justStoleSomething;
        this.justStolenGiftID = saved.justStolenGiftID;
        this.stealCountThisRound = saved.stealCountThisRound;
        this.firstPlayerWasStolenFrom = saved.firstPlayerWasStolenFrom;
        this.lastTurnStartTime = saved.lastTurnStartTime; // so the time spent before the mistake still counts
        this.showStealEventText = false;
        this.undoSnapshot = null; // only one step back
      },
      findGiftByID(giftID) {
        for (let i = 0; i < this.gifts.length; i++) {
          const gift = this.gifts[i];
          if (gift.id === giftID) {
            return gift;
          }
        }
      },
      // Some gifts have "glitchAfterVideo" set in gameDefinition.js: once their video finishes, the game falls apart.
      // If the gift also has an "afterGlitchVideoName", that video then plays in the same player, and when it ends
      // the turn moves on by itself (the same as clicking Continue).
      async onGiftVideoEnded() {
        const gift = this.justOpenedGift;
        if (this.playingAfterGlitchVideo) {
          this.onContinueAfterGift();
          return;
        }
        if (!gift.glitchAfterVideo) {
          return;
        }

        await playGlitch();

        // The glitch blocks clicks, but the page could still have been left or reloaded while it ran
        const video = this.$refs.giftVideo;
        if (!gift.afterGlitchVideoName || !this.showBigGift || this.justOpenedGift.id !== gift.id || !video) {
          return;
        }
        this.playingAfterGlitchVideo = true;
        await this.$nextTick(); // let the <source> pick up the new file name
        video.load();
        video.play().catch(err => console.log("after-glitch video failed to play: " + err));
      },
      onContinueAfterGift() {
        const cleanUp = () => {
          this.showBigGift = false;
          this.justStoleSomething = false;
          this.justStolenGiftID = 0;
          searching = false;
        };

        this.currentPlayer.giftID = this.justOpenedGift.id;
        this.currentPlayer.giftDesc = this.justOpenedGift.description;
        this.restartTurnTime();

        //Find the next player who doesn't have a gift because now it's their turn
        let searching = true;
        let counter = 0;
        while (searching) {
          counter++;
          const nextPlayerOrder = this.currentPlayer.order + counter;
          console.log("next player order: " + nextPlayerOrder);
          if (nextPlayerOrder <= this.players.length) {
            const player = this.findPlayerByOrder(nextPlayerOrder);
            if (player.giftID <= 0) {
              console.log("next player: " + player.name);
              this.currentPlayer = player;
              cleanUp();
            }
          }
          else {
            console.log("game finished!");
            cleanUp();

            if (this.firstPlayerEndSwap && (this.firstPlayerEndSwapStrict || !this.firstPlayerWasStolenFrom)) {
              this.promptEndSwap();
            }
            else {
              this.finishGame();
            }
          }
        }
      },
      promptEndSwap() {
        this.awaitingEndSwapDecision = true;
        this.modal.create({ body: "Does " + this.players[0].name + " want to swap?", okTitle: "OK", cancelTitle: "Cancel", centered: true })
          .show()
          .then(event => {
            this.awaitingEndSwapDecision = false;
            this.doingEndSwap = event.ok === true;
            if (this.doingEndSwap) {
              this.currentPlayer = this.players[0];
            }
            else {
              this.finishGame();
            }
          })
          .catch(err => {
            console.log("failed for some reason: " + err);
          })
      },
      onContinueAfterSteal() {
        this.restartTurnTime();
        this.showStealEventText = false;
        if (this.doingEndSwap && !this.bonusPending) {
          this.finishGame();
        }
      },
      onBonusSpinEnd(prize) {
        const gift = this.bonusGifts.find(g => g.id === prize.id);
        gift.recipient = this.bonusRecipient.name;
        this.bonusWinnerId = gift.id;
        if (this.bonusGiftsRemaining === 0) { // that was the last one, so nobody is eligible anymore
          this.players.forEach(p => { p.bonusEligible = false; });
        }
        setTimeout(() => { this.bonusResultVisible = true; }, 1500);
      },
      onContinueAfterBonus() {
        this.bonusRecipientId = 0;
        this.bonusWinnerId = 0;
        this.bonusResultVisible = false;
        this.restartTurnTime();
        if (this.doingEndSwap) {
          this.finishGame();
        }
      },
      finishGame() {
        const audio = new Audio(thatsTheGameSound);
        audio.play();
        this.buildReport();
      },
      buildReport() {
        function convertTimeToString(ms, delim = " : ") {
          const showWith0 = value => (value < 10 ? `0${value}` : value);
          const hours = showWith0(Math.floor((ms / (1000 * 60 * 60)) % 60));
          const minutes = showWith0(Math.floor((ms / (1000 * 60)) % 60));
          const seconds = showWith0(Math.floor((ms / 1000) % 60));
          return `${parseInt(hours) ? `${hours}${delim}` : ""}${minutes}${delim}${seconds}`;
        }

        for (let i = 0; i < this.players.length; i++) {
          const player = this.players[i];
          player.timeSpentFormatted = convertTimeToString(player.timeSpentMilliseconds);
          const gift = this.findGiftByID(player.giftID);
          if (gift) {
            gift.recipient = player.name;
          }
        }

        this.bonusGiftFields = [
          { key: 'name', label: 'Gift', sortable: false },
          { key: 'giver', label: 'From', sortable: false },
          { key: 'recipient', label: 'To', sortable: false, formatter: ({ value }) => value || 'Not awarded' },
        ];
        this.distributionFields = [
          { key: 'description', label: 'Gift', sortable: false },
          { key: 'giver', label: 'From', sortable: true },
          { key: 'recipient', label: 'To', sortable: false },
        ];
        this.favoriteGiftsFields = [
          { key: 'description', label: 'Gift', sortable: false },
          { key: 'stolenCount', label: 'Steal Count', sortable: true },
        ];
        this.biggestStealersFields = [
          { key: 'name', label: 'Name', sortable: false },
          { key: 'stealInitiatorCount', label: 'Steals', sortable: true },
        ];
        this.mostPickedOnFields = [
          { key: 'name', label: 'Name', sortable: false },
          { key: 'stolenFromCount', label: 'Times Stolen From', sortable: true },
        ];
        this.slowPokesFields = [
          { key: 'name', label: 'Name', sortable: false },
          { key: 'timeSpentMilliseconds', label: 'Total Turn Time (ms)', sortable: true },
          { key: 'timeSpentFormatted', label: 'Total Turn Time', sortable: true },
        ];
        this.finished = true;
      },
      copyUrl() {
        this.$refs.justOpenedGiftUrlRef.select();
        document.execCommand("copy");
      },
      enterStealBorder(el) {
        Velocity(el, { opacity: 1, width: '1400px', height: '720px', 'margin-left': '-700px', top: '300px' }, { duration: 1000 });
      },
      enterStealOtherStuff(el) {
        Velocity(el, { opacity: 0 }, { duration: 999});
        Velocity(el, { opacity: 1 }, { duration: 1});
      },
      enterProhibitedEndBorder(el) {
        Velocity(el, { opacity: 1, width: '1400px', height: '720px', 'margin-left': '-700px', top: '300px' }, { duration: 1000 });
      },
      enterProhibitedEndOtherStuff(el) {
        Velocity(el, { opacity: 0 }, { duration: 999});
        Velocity(el, { opacity: 1 }, { duration: 1});
      },
      enterBigGift(el) {
        Velocity(el, { opacity: 1, width: '900px', height: '720px', 'margin-left': '-450px', top: '150px' }, { duration: 1000 });
        Velocity(el, { width: '900px' }, { duration: 600});
        Velocity(el, { rotateY: '90deg' }, { duration: 300});
      },
      enterBigGiftVideo(el) {
        Velocity(el, { opacity: 0 }, { duration: 1599});
        Velocity(el, { opacity: 1 }, { duration: 1});
        Velocity(el, { rotateY: '90deg' }, { duration: 300, loop: 1});
        Velocity(el, { width: '1800px', height: '1200px', 'margin-left': '-900px', top: '50px' }, { duration: 2000 });
      },
      enterAfterGiftButton(el) {
        Velocity(el, { opacity: 0 }, { duration: 4499});
        Velocity(el, { opacity: 1 }, { duration: 100});
      },
      enterAfterGiftVideo(el) {
        Velocity(el, { opacity: 0 }, { duration: 4499});
        Velocity(el, { opacity: 1 }, { duration: 500});
        setTimeout(()=> this.$refs.giftVideo.play(), 5100);
      },
      splitIntoColumns() {
        let listCounter = 1;
        for (let i = 0; i < this.players.length; i++) {
          const player = this.players[i];
          if (listCounter === 1) {
            this.playersColumn1.push(player);
          }
          if (listCounter === 2) {
            this.playersColumn2.push(player);
          }
          if (listCounter === 3) {
            this.playersColumn3.push(player);
          }

          listCounter++;
          if (listCounter === 4) {
            listCounter = 1;
          }
        }
      },
      setupNewGame() {
        function shuffle(a) {
          for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
          }
          return a;
        }

        //Either randomize the gifts or put them in the pre-defined order
        if (this.randomizeGiftPlacement) {
          this.gifts = shuffle(this.gifts);
        } else {
          const tempGifts = []
          for (let i = 0; i < this.gifts.length; i++) {
            for (let j = 0; j < this.gifts.length; j++) {
              const gift = this.gifts[j];
              if (gift.number === (i + 1)) {
                tempGifts.push(gift);
              }
            }
          }
          this.gifts = tempGifts;
        }
        //Assign random gift colors
        const possibleGiftColors = ["blue", "green", "orange", "pink", "red", "yellow"]
        for (let i = 0; i < this.gifts.length; i++) {
          const gift = this.gifts[i];
          gift.number = i + 1
          gift.color = possibleGiftColors[Math.floor(Math.random() * possibleGiftColors.length)];
        }

        const playersSorted = [];
        for (let i = 0; i < this.players.length; i++) {
          console.log("searching for order " + (i + 1))
          const player = this.findPlayerByOrder(i + 1)
          console.log("Found " + player.name)
          playersSorted.push(player);
        }
        this.players = playersSorted;

        this.splitIntoColumns();

        //Assign the orders so it goes down each list
        let playerCounter = 1;
        for (let i = 0; i < this.playersColumn1.length; i++) {
          this.playersColumn1[i].order = playerCounter;
          playerCounter++;
        }
        for (let i = 0; i < this.playersColumn2.length; i++) {
          this.playersColumn2[i].order = playerCounter;
          playerCounter++;
        }
        for (let i = 0; i < this.playersColumn3.length; i++) {
          this.playersColumn3[i].order = playerCounter;
          playerCounter++;
        }

        this.currentPlayer = this.findPlayerByOrder(1);
        this.restartTurnTime();
      },
      // Resume a saved game. Anything that was mid-animation is resolved immediately instead of replayed.
      restoreGame(saved) {
        this.players = saved.players;
        this.gifts = saved.gifts;
        this.bonusGifts = saved.bonusGifts || this.bonusGifts; // saves from before bonus gifts existed have none
        this.bonusRecipientId = saved.bonusRecipientId || 0;
        this.bonusWinnerId = saved.bonusWinnerId || 0;
        this.bonusResultVisible = this.bonusWinnerId !== 0; // if it already landed, go straight to the result
        this.splitIntoColumns();
        this.currentPlayer = this.players.find(p => p.id === saved.currentPlayerId);
        this.finished = saved.finished;
        this.doingEndSwap = saved.doingEndSwap;
        this.endOverride = saved.endOverride;
        this.firstPlayerWasStolenFrom = saved.firstPlayerWasStolenFrom;
        this.justStoleSomething = saved.justStoleSomething;
        this.justStolenGiftID = saved.justStolenGiftID;
        this.openedGiftCount = saved.openedGiftCount;
        this.stealLimitInPlace = saved.stealLimitInPlace;
        this.stealLimitThisRound = saved.stealLimitThisRound;
        this.stealCountThisRound = saved.stealCountThisRound;
        this.restartTurnTime(); // time the page was closed doesn't count against the current player

        if (this.finished) {
          this.buildReport();
        } else if (saved.showBigGift) {
          // Reload happened during a gift reveal: skip it, same as clicking "Continue"
          this.justOpenedGift = this.findGiftByID(saved.justOpenedGiftId);
          this.onContinueAfterGift();
        } else if (saved.showStealEventText) {
          // Reload happened during a steal announcement: the steal is already applied, so just continue
          this.onContinueAfterSteal();
        } else if (saved.awaitingEndSwapDecision) {
          this.promptEndSwap();
        }
        // A pending "can they end the game?" vote is simply dropped; they can click the last gift again.
      },
    },
    beforeUnmount() {
      stopGlitch();
      this.stopGoatScreams();
      undoState.available = false;
      undoState.undo = () => {};
    },
    mounted() {
      undoState.undo = () => this.undoLastSteal();
      const saved = loadGame();
      if (saved) {
        this.restoreGame(saved);
      } else {
        this.setupNewGame();
      }
    },
  }
</script>

<style scoped>
  .current-player-area {
    text-align: center;
    margin-top: 210px;
    width: 800px;
    margin-left: -400px;
    height: 115px;
    left: 50%;
  }
  .player-list-item {
    font-size: 22px;
  }
  /* Doubled up with .player-list-item so it beats Bootstrap's blue ".list-group-item.active", which every player who has had a turn has */
  .player-list-item.player_list_item_bonus {
    background-color: green;
    border-color: green;
  }
  .gift-area {
    cursor: pointer;
    position: relative; /* the number is positioned inside this; Bootstrap 5 columns no longer do it */
    display: inline-block;
  }
  .gift-image {
    width: 150px;
    height: 120px;
    margin-bottom: 10px;
  }
  .gift-number {
    position: absolute;
    top: 0;
    left: 0;
    width: 75px; /* the left half of the gift box, beside the vertical ribbon */
    height: 120px;
    padding-top: 25px; /* the box part of the gift sits below the bow */
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 30px;
    font-weight: bold;
    color: black;
    text-shadow: 0 0 4px #fff, 0 0 4px #fff, 0 0 4px #fff; /* white halo so it reads on every gift colour */
  }
  .gift-number p {
    margin: 0;
  }
  .big-gift {
    position: fixed;
    z-index: 999999;
    left:50%;
    width: 0;
    height: 0;
    margin-left: 0;
    top: 99%;
  }
  .big-gift-video {
    position: fixed;
    opacity: 0;
    z-index: 9999;
    left: 50%;
    width: 850px;
    height: 510px;
    margin-left: -425px;
    top: 360px;
  }
  #continue-after-gift-button {
    opacity: 0;
    width: 380px;
    position: fixed;
    left: 50%;
    margin-left: -190px;
    top: 1120px;
    z-index: 999999999;
    height: 80px;
  }
  #copy-url-button {
    opacity: 0;
    position: fixed;
    right: 0;
    top: 50px; /* leave room for the menu gear in the corner */
    z-index: 999999999;
  }
  .steal-event-text {
    opacity: 0;
    position: fixed;
    color: white;
    z-index: 99999999;
    width: 1400px;
    margin-left: -700px;
    top: 630px;
    left: 50%;
    text-align: center;
    font-size: 40px;
  }
  #steal-event-continue-button {
    opacity: 0;
    position: fixed;
    color: white;
    z-index: 99999999;
    width: 300px;
    margin-left: -150px;
    top: 800px;
    left: 50%;
    text-align: center;
    font-size: 40px;
  }
  #prohibited-end-yup-button {
    opacity: 0;
    position: fixed;
    color: white;
    z-index: 99999999;
    width: 300px;
    margin-left: -150px;
    top: 800px;
    left: 35%;
    text-align: center;
    font-size: 40px;
  }
  #prohibited-end-nope-button {
    opacity: 0;
    position: fixed;
    color: white;
    z-index: 99999999;
    width: 300px;
    margin-left: -150px;
    top: 800px;
    left: 65%;
    text-align: center;
    font-size: 35px;
  }
  #steal-counter-container {
    position: fixed;
    top: 50px; /* leave room for the menu gear in the corner */
    right: 0;
    z-index: 99999999;
    background: white;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  }
  #gift-video {
    position: fixed;
    opacity: 0;
    z-index: 99999999;
    width: 1450px;
    height: 820px;
    top: 240px;
    margin-left: -725px;
    left: 50%;
    object-fit: contain;
  }
  .bonus-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000; /* above the board but below Bootstrap modals (1050+), so "Start a new game" still works */
    background: rgba(0, 0, 0, 0.85);
    color: white;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }
  .bonus-wheel {
    width: 700px;
    max-width: 90vw;
  }
  .bonus-image {
    max-width: 700px;
    max-height: 600px;
    margin: 20px 0;
    border-radius: 8px;
  }
  .report-header {
    margin-top: 30px;
  }
  .player-gift-text {
    float: right
  }
</style>
