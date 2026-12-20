function createPlayer(name) {
  return {
    id: Math.floor(Math.random() * 1000000000),
    name: name,
    order: 0,
    giftID: -1,
    giftDesc: '',
    selected: false,
    stealInitiatorCount: 0,
    stolenFromCount: 0,
    timeSpentMilliseconds: 0,
    timeSpentFormatted: '',
  }
}

function createGift(giver, videoName, description, url, glitchAfterVideo = false, afterGlitchVideoName = '') {
  return {
    id: Math.floor(Math.random() * 1000000000),
    opened: false,
    number: 0,
    color: '',
    giver: giver,
    recipient: '',
    videoName: videoName,
    description: description,
    url: url,
    stolenCount: 0,
    glitchAfterVideo: glitchAfterVideo, // true = when the video ends, the whole screen glitches out (see src/glitch.js)
    afterGlitchVideoName: afterGlitchVideoName, // optional 2nd video (in src/assets/giftvideos/) that plays once the glitch is over; the turn then moves on by itself
  }
}

// A bonus gift is won by spinning the wheel. "image" is a file name in src/assets/bonusgifts/
function createBonusGift(name, giver, image) {
  return {
    id: Math.floor(Math.random() * 1000000000) + 1, // the wheel needs ids greater than 0
    name: name,
    giver: giver,
    image: image,
    recipient: '', // filled in with the player's name when the gift is awarded
  }
}

export const config = {
  firstPlayerEndSwap: true,
  firstPlayerEndSwapStrict: false,
  goatScreamAfterSeconds: 45, // seconds a player can take before the goat starts screaming; 0 turns it off
  players: [
    createPlayer("Steve"),
    createPlayer("Alice"),
    createPlayer("Mark"),
    createPlayer("Megan"),
  ],
  gifts: [
    createGift("Steve & Alice", "eatchild", "Eat child book", 'https://www.amazon.com/Id-Really-Like-Eat-Child/dp/0307930084 Eat child book'),
    createGift("Steve & Alice", "tubeguy", "Tube Guy", 'https://www.amazon.com/dp/0762462876/ref=cm_sw_r_oth_api_fabc_xwsVFbNZQG4XN Tube guy'),
    createGift("Mark & Megan", "bluetooth", "Bluetooth hat", 'https://www.amazon.com/dp/B0163N2T38/ref=cm_sw_r_oth_api_fabc_4kTUFb86557J4 Bluetooth hat'),
    createGift("Mark & Megan", "pizza", "Pizza pocket", 'https://www.amazon.com/dp/B07J38FBP9/ref=cm_sw_r_oth_api_fabc_WLtVFbZ3Z2V5C Pizza pocket'),
  ],
  bonusGifts: [
    createBonusGift("Candle", "Steve & Alice", "candle.png"),
    createBonusGift("Gift card", "Mark & Megan", "gift_card.png"),
    createBonusGift("Chocolates", "Steve & Alice", "chocolates.png"),
  ],
};
