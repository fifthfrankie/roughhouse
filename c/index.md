# Roughhouse: 27 animated components

Choose with the table, then use only that component's recipe. Do not open the .js files.
Paths start at the folder that holds c/. While the gallery runs locally, that is http://localhost:4321/ (or whatever address `npm start` prints).
Skip a component if its "not when" applies. No more than two on a page.

Categories (like a component library): Headlines, Controls, Reveals, Lists & data.

| id | category | good for | not when |
|---|---|---|---|
| slice | Headlines | one big headline or image people should not scroll past | the text is long, or the page already uses it once |
| wheel | Controls | choosing one of 4 to 16 short options | people need to compare the options side by side |
| squeeze | Headlines | a short word or two that should fill a whole area | the words must be read quickly, or have more than about 8 letters a line |
| flipdots | Headlines | a few short words that take turns, such as a status or next stop | a word is over about 10 letters, or uses anything beyond A to Z and 0 to 9 |
| cloth | Headlines | one announcement, sale or event name | the space is small, or people need to copy the text |
| peel | Reveals | a before and after, an offer or an answer to reveal | what is underneath is something everyone must see |
| keys | Headlines | a short phrase about typing, making or shortcuts | the phrase is over about 16 letters |
| sand | Headlines | one or two short words in a hero or on an empty page | the words must stay readable at every moment |
| zip | Reveals | something new to unveil, such as a collection or a date | what is inside is something everyone must see |
| tear | Controls | one main action, such as claiming a ticket or a code | people repeat the action often |
| marbles | Lists & data | 6 to 16 short tags, such as skills or topics | the order of the items matters |
| iris | Reveals | a photo or line worth a closer look | people need to read the whole content at once |
| strings | Lists & data | any list with dividers, such as a menu, a set list or opening hours | there are fewer than 3 rows |
| cradle | Lists & data | 4 to 7 very short items, such as steps, years or numbers | an item is longer than about 5 letters |
| cord | Controls | a switch between two states, such as light and dark | there are more than two states |
| domino | Headlines | one word of 4 to 9 letters about causes, steps or momentum | the word is over about 10 letters |
| puddle | Headlines | a calm headline, or a wide band between two sections | the page already has another moving background |
| dice | Controls | letting chance pick one of up to 6 short options | people should pick for themselves |
| balance | Lists & data | two amounts in the same unit, where one outweighs the other | there are more than two amounts, or the units differ |
| bubblewrap | Reveals | a small reward, a wait or an empty state | the message underneath is urgent |
| map | Lists & data | 3 to 6 steps or places in a fixed order | a panel needs more than a few words |
| fridge | Headlines | a playful headline or a page-not-found message | the text is over about 20 letters |
| jelly | Controls | the one button that matters most on a page | there are several buttons in a row |
| tightrope | Controls | picking a rough number, such as a budget or a group size | people must enter an exact number |
| scratch | Reveals | a code, prize or surprise people should uncover themselves | the message must be read straight away |
| stamp | Controls | confirming one action, such as booking, sending or approving | the action can be undone, or happens again and again |
| deck | Reveals | a short stack of cards, such as steps, tips or testimonials, read one at a time | there are more than about 8 cards, or people need to compare them side by side |

## Rules

Call stop() when the element is removed. Give the element a size.
Left alone, a component plays by itself to show what it does. Put data-demo="off" on the element to prevent that, and always when the page acts on its event.
Font and text colour come from the page. Set --accent and --bg on the element to the site's own colours.
Use real words from the page, never the sample text.

## Recipes

### slice
Copy c/slice.js and c/play.js into the project, side by side, unchanged.
Markup: <div>Fresh cut</div>
Start: import slice from './slice.js'; const stop = slice(element, {"gap":16,"heal":1.4});

### wheel
Copy c/wheel.js and c/play.js into the project, side by side, unchanged.
Markup: <ul><li>Ramen</li><li>Tacos</li><li>Pierogi</li><li>Dosa</li><li>Pho</li><li>Pizza</li><li>Laksa</li><li>Falafel</li></ul>
Start: import wheel from './wheel.js'; const stop = wheel(element, {"friction":0.9});
Event: 'pick' on the element, once the visitor has done it. event.detail is the chosen text.

### squeeze
Copy c/squeeze.js and c/play.js into the project, side by side, unchanged.
Markup: <div>MORE<br>ROOM</div>
Start: import squeeze from './squeeze.js'; const stop = squeeze(element, {"strength":5,"spread":0.2,"gap":6});

### flipdots
Copy c/flipdots.js and c/play.js into the project, side by side, unchanged.
Markup: <div>Hello, 21:45, Go home</div>
Start: import flipdots from './flipdots.js'; const stop = flipdots(element, {"hold":2.6,"brush":2.4,"off":"#333333"});

### cloth
Copy c/cloth.js and c/play.js into the project, side by side, unchanged.
Markup: <div>Wash<br>day</div>
Start: import cloth from './cloth.js'; const stop = cloth(element, {"wind":1,"gravity":1});

### peel
Copy c/peel.js and c/play.js into the project, side by side, unchanged.
Markup: <div><div class="front">Peel<br>me</div><div class="behind">Oh,<br>hi</div></div>
Start: import peel from './peel.js'; const stop = peel(element, {"back":"#fffaf0","restick":2});

### keys
Copy c/keys.js and c/play.js into the project, side by side, unchanged.
Markup: <div>Press any key</div>
Start: import keys from './keys.js'; const stop = keys(element, {"travel":0.16,"speed":0.16,"sound":false});

### sand
Copy c/sand.js and c/play.js into the project, side by side, unchanged.
Markup: <div>Dig<br>here</div>
Start: import sand from './sand.js'; const stop = sand(element, {"grain":4,"brush":5,"rebuild":3.5});

### zip
Copy c/zip.js and c/play.js into the project, side by side, unchanged.
Markup: <div><div class="inside">New<br>coats</div></div>
Start: import zip from './zip.js'; const stop = zip(element, {"teeth":6});

### tear
Copy c/tear.js and c/play.js into the project, side by side, unchanged.
Markup: <div><div><strong>Night train</strong><span>Platform 4, 23:10</span></div><button type="button">Admit one</button></div>
Start: import tear from './tear.js'; const stop = tear(element, {"tooth":9,"again":1.3});
Event: 'tear' on the element, once the visitor has done it.

### marbles
Copy c/marbles.js and c/play.js into the project, side by side, unchanged.
Markup: <ul><li>Jazz</li><li>Funk</li><li>Soul</li><li>Dub</li><li>Bossa nova</li><li>House</li><li>Folk</li><li>Punk</li><li>Techno</li><li>Blues</li><li>Ska</li></ul>
Start: import marbles from './marbles.js'; const stop = marbles(element, {"bounce":0.45,"gravity":1,"size":1});

### iris
Copy c/iris.js and c/play.js into the project, side by side, unchanged.
Markup: <div><div class="inside">Look<br>closer</div></div>
Start: import iris from './iris.js'; const stop = iris(element, {"blades":9,"size":0.26});

### strings
Copy c/strings.js and c/play.js into the project, side by side, unchanged.
Markup: <ul><li><span>Monday</span><span>7 to 4</span></li><li><span>Tuesday</span><span>7 to 4</span></li><li><span>Wednesday</span><span>closed</span></li><li><span>Thursday</span><span>7 to 6</span></li><li><span>Friday</span><span>7 till late</span></li></ul>
Start: import strings from './strings.js'; const stop = strings(element, {"pull":34,"ring":2.6,"sound":false});

### cradle
Copy c/cradle.js and c/play.js into the project, side by side, unchanged.
Markup: <ul><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li></ul>
Start: import cradle from './cradle.js'; const stop = cradle(element, {"damping":0.12,"sound":false});

### cord
Copy c/cord.js and c/play.js into the project, side by side, unchanged.
Markup: <div><div>Good<br>night</div></div>
Start: import cord from './cord.js'; const stop = cord(element, {"on":true,"sound":false});
Event: 'toggle' on the element, once the visitor has done it. event.detail is true or false.

### domino
Copy c/domino.js and c/play.js into the project, side by side, unchanged.
Markup: <div>Knock on</div>
Start: import domino from './domino.js'; const stop = domino(element, {"pause":1.4,"sound":false});

### puddle
Copy c/puddle.js and c/play.js into the project, side by side, unchanged.
Markup: <div>Come on in</div>
Start: import puddle from './puddle.js'; const stop = puddle(element, {"depth":1,"calmness":0.985});

### dice
Copy c/dice.js and c/play.js into the project, side by side, unchanged.
Markup: <ul><li>Cook</li><li>Order in</li><li>Eat out</li><li>Leftovers</li><li>Toast</li><li>Skip it</li></ul>
Start: import dice from './dice.js'; const stop = dice(element, {"sound":false});
Event: 'roll' on the element, once the visitor has done it. event.detail is the option it landed on.

### balance
Copy c/balance.js and c/play.js into the project, side by side, unchanged.
Markup: <div><div data-weight="31">Meetings<br>31 h</div><div data-weight="9">Work<br>9 h</div></div>
Start: import balance from './balance.js'; const stop = balance(element, {"swing":1});

### bubblewrap
Copy c/bubblewrap.js and c/play.js into the project, side by side, unchanged.
Markup: <div>All<br>gone</div>
Start: import bubblewrap from './bubblewrap.js'; const stop = bubblewrap(element, {"size":52,"refill":1.5,"sound":false});
Event: 'popped' on the element, once the visitor has done it.

### map
Copy c/map.js and c/play.js into the project, side by side, unchanged.
Markup: <div><div><b>1</b>Harbour</div><div><b>2</b>Old town</div><div><b>3</b>Hill</div><div><b>4</b>Beach</div></div>
Start: import map from './map.js'; const stop = map(element, {"closed":76});

### fridge
Copy c/fridge.js and c/play.js into the project, side by side, unchanged.
Markup: <div>Buy more milk</div>
Start: import fridge from './fridge.js'; const stop = fridge(element, {"tidy":4,"tilt":9});

### jelly
Copy c/jelly.js and c/play.js into the project, side by side, unchanged.
Markup: <div><button type="button">Join in</button></div>
Start: import jelly from './jelly.js'; const stop = jelly(element, {"wobble":1});

### tightrope
Copy c/tightrope.js and c/play.js into the project, side by side, unchanged.
Markup: <div><input type="range" aria-label="Guests" min="1" max="60" value="24"></div>
Start: import tightrope from './tightrope.js'; const stop = tightrope(element, {"sag":0.5,"prefix":"","suffix":""});

### scratch
Copy c/scratch.js and c/play.js into the project, side by side, unchanged.
Markup: <div><div>10%<br>off</div></div>
Start: import scratch from './scratch.js'; const stop = scratch(element, {"brush":46,"again":4});
Event: 'scratch' on the element, once the visitor has done it.

### stamp
Copy c/stamp.js and c/play.js into the project, side by side, unchanged.
Markup: <div><button type="button">Booked</button></div>
Start: import stamp from './stamp.js'; const stop = stamp(element, {"again":3,"sound":false});
Event: 'stamp' on the element, once the visitor has done it.

### deck
Copy c/deck.js and c/play.js into the project, side by side, unchanged.
Markup: <ul><li>Pick a card</li><li>Read it twice</li><li>Pass it on</li><li>Start again</li></ul>
Start: import deck from './deck.js'; const stop = deck(element, {"tilt":4});
Event: 'deal' on the element, once the visitor has done it. event.detail is the text of the card now on top.
