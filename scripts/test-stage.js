import assert from "node:assert";
import { stageAt } from "../src/components/hero/stage.js";

const vh = 1000;
assert.equal(stageAt([], vh), 0);
assert.equal(stageAt([1000, 2500], vh), 0, "page top is the portrait");
assert.equal(stageAt([700, 2500], vh), 0.5, "half way into the first shape");
assert.equal(stageAt([-900, 2500], vh), 1, "long section holds its shape");
assert.equal(stageAt([-2000, 450], vh), 2);
console.log("stageAt ok");
