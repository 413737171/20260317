let inputText = "淡江大學"; // 初始文字
let currentFontSize = 200; // 將預設字體大小設為 200px
let sizeSlider; // 宣告拖拉桿變數
let jumpButton; // 宣告跳動按鈕變數
let waveIntensity = 0; // 波浪強度（0 到 1 之間的緩衝值）
let isJumping = false; // 是否正在持續跳動的狀態
let siteSelect; // 宣告下拉式選單變數
let iframe; // 將 iframe 提升為全域變數

function setup() {
  // 建立全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  
  // 取得輸入框元素
  let textInput = document.getElementById('textInput');
  
  // 建立拖拉桿：最小值 5，最大值 500，預設值為 currentFontSize
  sizeSlider = createSlider(5, 500, currentFontSize);
  sizeSlider.style('width', '200px');
  sizeSlider.addClass('custom-slider');

  if (textInput) {
    // 初始化輸入框的值
    textInput.value = inputText;
    
    // 監聽輸入框的輸入事件
    textInput.addEventListener('input', function() {
      inputText = this.value;
    });
    // 將拉桿移動到輸入框的正後方（右側）
    textInput.after(sizeSlider.elt);
    sizeSlider.style('margin-left', '15px'); // 與輸入框保持間距
    sizeSlider.style('vertical-align', 'middle'); // 確保垂直對齊

    // 建立跳動按鈕
    jumpButton = createButton('跳動');
    jumpButton.addClass('custom-button');
    sizeSlider.elt.after(jumpButton.elt); // 將按鈕放在滑桿右邊
    jumpButton.style('margin-left', '15px'); // 與滑桿保持間距
    jumpButton.style('vertical-align', 'middle'); // 確保垂直對齊
    jumpButton.mousePressed(triggerJump); // 綁定按鈕點擊事件

    // 建立下拉式選單
    siteSelect = createSelect();
    siteSelect.option('淡江大學');
    siteSelect.option('教科系');
    jumpButton.elt.after(siteSelect.elt); // 放在按鈕右邊
    siteSelect.style('margin-left', '50px'); // 與按鈕距離 50px
    siteSelect.style('vertical-align', 'middle');
    siteSelect.changed(handleSiteChange); // 綁定切換事件

    // 建立位於中間的 DIV 容器，與四周保持 200px 距離
    let tkuContainer = createDiv('');
    tkuContainer.style('position', 'fixed');
    tkuContainer.style('top', '200px');
    tkuContainer.style('left', '200px');
    tkuContainer.style('right', '200px');
    tkuContainer.style('bottom', '200px');
    tkuContainer.style('z-index', '5'); // 確保在畫布上方
    tkuContainer.style('background', 'white');
    tkuContainer.style('border', '1px solid #ccc');
    tkuContainer.style('box-shadow', '0 4px 15px rgba(0,0,0,0.1)');

    // 在 DIV 內嵌入淡江大學網頁
    iframe = createElement('iframe');
    iframe.attribute('src', 'https://www.tku.edu.tw');
    iframe.style('width', '100%');
    iframe.style('height', '100%');
    iframe.style('border', 'none');
    iframe.parent(tkuContainer);
  } else {
    sizeSlider.position(10, 10); // 如果找不到輸入框，則維持原位在左上角
  }

  // 動態注入 CSS 樣式
  let style = document.createElement('style');
  style.innerHTML = `
    .custom-slider {
      -webkit-appearance: none;
      height: 6px;
      background: #ddd;
      border-radius: 5px;
      outline: none;
      opacity: 0.7;
      transition: opacity .2s;
    }
    .custom-slider:hover {
      opacity: 1;
    }
    .custom-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 18px;
      height: 18px;
      background: #333;
      cursor: pointer;
      border-radius: 50%;
      border: 2px solid #fff;
      box-shadow: 0 1px 4px rgba(0,0,0,0.2);
    }
    .custom-slider::-moz-range-thumb {
      width: 18px;
      height: 18px;
      background: #333;
      cursor: pointer;
      border-radius: 50%;
      border: 2px solid #fff;
    }
    .custom-button {
      background-color: #4CAF50; /* Green */
      border: none;
      color: white;
      padding: 8px 16px;
      text-align: center;
      text-decoration: none;
      display: inline-block;
      font-size: 14px;
      margin: 4px 2px;
      cursor: pointer;
      border-radius: 4px;
      transition: background-color 0.3s ease;
    }
    .custom-button:hover {
      background-color: #45a049;
    }
  `;
  document.head.appendChild(style);
  
  // 設定文字字型和大小
  textSize(currentFontSize);
  textAlign(CENTER, CENTER);
}

function draw() {
  // 從拖拉桿取得目前的數值
  currentFontSize = sizeSlider.value();

  // 白色背景
  background(255);
  
  // 設定文字樣式
  fill(0); // 黑色文字
  textSize(currentFontSize);
  
  // 計算文字寬度和重複次數
  let tw = textWidth(inputText);
  
  // 如果輸入文字為空，顯示默認提示
  if (inputText === "") {
    fill(150);
    textAlign(CENTER, CENTER);
    text("輸入文字後顯示在這裡", width / 2, height / 2);
    return;
  }
  
  // 計算垂直與水平重複次數
  let lineHeight = currentFontSize * 1.2; // 設定行距（字體大小的 1.2 倍）
  let paddingX = 30; // 設定文字之間的水平距離
  let horizontalStep = tw + paddingX; // 水平位移量：文字寬度 + 間距
  let verticalStep = lineHeight * 2; // 設定垂直位移為兩倍行高，達成「空一行」的效果
  let repeatCountX = Math.ceil(width / horizontalStep) + 1;
  let repeatCountY = Math.ceil(height / verticalStep) + 1;
  
  fill(0);
  textAlign(LEFT, TOP);

  // 使用 lerp 讓波浪強度的切換變得緩和
  let targetIntensity = isJumping ? 1.0 : 0.0;
  waveIntensity = lerp(waveIntensity, targetIntensity, 0.05);

  // 使用巢狀迴圈繪製全螢幕文字矩陣
  for (let y = 0; y < repeatCountY; y++) {
    for (let x = 0; x < repeatCountX; x++) {
      // 基於時間與網格位置計算波浪位移
      let offsetX = sin(frameCount * 0.05 + y * 0.5) * (currentFontSize * 0.2) * waveIntensity;
      let offsetY = cos(frameCount * 0.05 + x * 0.5) * (currentFontSize * 0.2) * waveIntensity;
      
      text(inputText, x * horizontalStep + offsetX, y * verticalStep + offsetY);
    }
  }
  
  // 繪製提示文字
  fill(150);
  textAlign(LEFT, BOTTOM);
  textSize(12);
  text("輸入文字數量：" + inputText.length + " | 目前字體大小：" + Math.round(currentFontSize) + " (拖拽滑鼠上下可縮放)", 10, height - 10);
}

// 視窗大小改變時重新建立畫布
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// 當滑鼠拖拽時觸發
function mouseDragged() {
  // 根據滑鼠垂直移動的距離 (pmouseY - mouseY) 來增減字體大小
  let diff = pmouseY - mouseY;
  currentFontSize += diff * 0.5; // 0.5 是縮放靈敏度
  currentFontSize = constrain(currentFontSize, 5, 500); // 限制字體大小在 5 到 500 之間
  sizeSlider.value(currentFontSize); // 同步更新拖拉桿的顯示位置
}

// 按鈕點擊事件處理函數
function triggerJump() {
  isJumping = !isJumping; // 切換開關狀態
  
  // 更新按鈕外觀，讓使用者知道目前的狀態
  if (isJumping) {
    jumpButton.html('停止波浪');
    jumpButton.style('background-color', '#f44336'); // 切換為紅色表示「停止」
  } else {
    jumpButton.html('波浪移動');
    jumpButton.style('background-color', '#4CAF50'); // 切換回綠色表示「開始」
  }
}

// 下拉選單切換處理
function handleSiteChange() {
  let selected = siteSelect.value();
  let textInput = document.getElementById('textInput');
  
  if (selected === '淡江大學') {
    inputText = "淡江大學";
    iframe.attribute('src', 'https://www.tku.edu.tw');
  } else if (selected === '教科系') {
    inputText = "教科系";
    iframe.attribute('src', 'https://www.et.tku.edu.tw');
  }
  
  // 同步更新網頁上的文字輸入框內容
  if (textInput) {
    textInput.value = inputText;
  }
}
