// 課程內容：每課有講解（body）與多題練習（tasks）。想增減課程只改這個檔案。
const tip = (t) => `<div class="tip"><b>小技巧</b>${t}</div>`;
const warn = (t) => `<div class="warn"><b>常見錯誤</b>${t}</div>`;

const LESSONS = [
{
  title: "print：讓程式說話",
  body: `<p><code>print()</code> 是最常用的函式，會把括號裡的內容顯示出來。文字（字串）要用引號 <code>" "</code> 或 <code>' '</code> 包起來，數字則不用。</p>
<pre class="py">print("哈囉")
print(2026)
print("1 + 1 =", 1 + 1)   # 逗號分隔多個項目，中間會自動加空格</pre>
<p>每個 <code>print</code> 預設會換行。想改分隔符號用 <code>sep</code>，想改結尾用 <code>end</code>：</p>
<pre class="py">print("A", "B", "C", sep="-")   # A-B-C
print("你好", end="！")
print("世界")                    # 你好！世界</pre>
<p><code>#</code> 後面是註解，Python 會忽略，用來寫給人看的說明。</p>
${warn("引號要成對，而且 print 要小寫。<code>Print(\"hi\")</code> 或 <code>print(\"hi)</code> 都會出錯。")}`,
  tasks: [
    { q: "印出：你好，Python!", expected: "你好，Python!", starter: "# 在這裡寫程式\n", hint: "print(\"...\")，括號裡放要顯示的文字。", solution: 'print("你好，Python!")' },
    { q: "用兩個 print 印出兩行：第一行「我在學 Python」，第二行「好有趣」。", expected: "我在學 Python\n好有趣", starter: "", hint: "每個 print 會自動換行，所以寫兩行 print 就好。", solution: 'print("我在學 Python")\nprint("好有趣")' },
    { q: "只用一個 print 加上 sep，印出：2026-12-6（三個數字 2026、12、6）", expected: "2026-12-6", starter: "", hint: "print(2026, 12, 6, sep=\"-\")", solution: 'print(2026, 12, 6, sep="-")' },
  ],
},
{
  title: "變數：替資料取名字",
  body: `<p>變數像貼了標籤的盒子。用 <code>=</code> 把資料放進去，之後用名字就能取出來。注意 <code>=</code> 是「放進去」，不是數學的「等於」。</p>
<pre class="py">name = "小美"
age = 10
print(name, "今年", age, "歲")
age = age + 1        # 可以重新指定，這次把 age 變成 11
print(age)</pre>
<p><strong>f-string</strong> 是把變數塞進句子最方便的寫法：字串前面加 <code>f</code>，變數放在 <code>{ }</code> 裡。</p>
<pre class="py">print(f"{name} 明年 {age + 1} 歲")</pre>
<p>命名規則：只能用字母、數字、底線，不能數字開頭，大小寫視為不同（<code>Age</code> 和 <code>age</code> 是兩個變數）。</p>
${tip("Python 可以一行指定多個變數：<code>a, b = 1, 2</code>，交換兩個變數也只要 <code>a, b = b, a</code>。")}
${warn("使用變數前一定要先指定。直接 <code>print(score)</code> 會得到 NameError。")}`,
  tasks: [
    { q: "建立變數 name 是「小明」、age 是 12，印出：小明 今年 12 歲", expected: "小明 今年 12 歲", starter: "name = \nage = \n", hint: "print(name, \"今年\", age, \"歲\")", solution: 'name = "小明"\nage = 12\nprint(name, "今年", age, "歲")' },
    { q: "a 是 1、b 是 2。把兩個變數的值交換，然後印出 a 和 b（中間一個空格）。", expected: "2 1", starter: "a = 1\nb = 2\n", hint: "a, b = b, a", solution: "a = 1\nb = 2\na, b = b, a\nprint(a, b)" },
    { q: "name 是「小美」、score 是 95。用 f-string 印出：小美 考了 95 分", expected: "小美 考了 95 分", starter: 'name = "小美"\nscore = 95\n', hint: 'print(f"{name} 考了 {score} 分")', solution: 'name = "小美"\nscore = 95\nprint(f"{name} 考了 {score} 分")' },
  ],
},
{
  title: "資料型態與轉換",
  body: `<p>每筆資料都有型態。最常見的四種：</p>
<pre class="py">42          # int    整數
3.14        # float  小數
"Python"    # str    字串（文字）
True        # bool   布林（只有 True / False）

print(type(3.14))   # &lt;class 'float'&gt;</pre>
<p>型態不同，能做的事就不同。<code>"3" + "4"</code> 是 <code>"34"</code>（字串相接），而 <code>3 + 4</code> 是 <code>7</code>。需要時用函式轉換：</p>
<pre class="py">int("42")      # 字串 → 整數 42
float("1.5")   # 字串 → 小數 1.5
str(100)       # 整數 → 字串 "100"
int(3.9)       # 3（直接捨去小數，不是四捨五入）
round(3.9)     # 4</pre>
${warn("字串和數字不能直接相加：<code>\"我\" + 12</code> 會出現 TypeError。要先用 <code>str(12)</code> 轉成字串，或改用 f-string。")}`,
  tasks: [
    { q: "印出 3.14 的型態（用 type）。", expected: "<class 'float'>", starter: "", hint: "print(type(3.14))", solution: "print(type(3.14))" },
    { q: "把字串 \"42\" 轉成整數後加 8，印出結果。", expected: "50", starter: 's = "42"\n', hint: "print(int(s) + 8)", solution: 's = "42"\nprint(int(s) + 8)' },
    { q: "age 是 12。不用 f-string，用 str() 與 + 組出並印出：我 12 歲", expected: "我 12 歲", starter: "age = 12\n", hint: 'print("我 " + str(age) + " 歲")', solution: 'age = 12\nprint("我 " + str(age) + " 歲")' },
  ],
},
{
  title: "數字運算",
  body: `<p>Python 可以當計算機用：</p>
<pre class="py">print(7 + 2)    # 9    加
print(7 - 2)    # 5    減
print(7 * 2)    # 14   乘
print(7 / 2)    # 3.5  除（結果一定是小數）
print(7 // 2)   # 3    整除（只留商）
print(7 % 2)    # 1    餘數
print(2 ** 10)  # 1024 次方</pre>
<p>運算順序和數學一樣：先乘除後加減，括號最優先。累加有簡寫：</p>
<pre class="py">score = 10
score += 5     # 等同 score = score + 5
score *= 2     # 30</pre>
${tip("<code>%</code> 很好用：判斷偶數看 <code>n % 2 == 0</code>，判斷整除看 <code>n % 3 == 0</code>。")}`,
  tasks: [
    { q: "price 是 50、qty 是 3，印出總價。", expected: "150", starter: "price = 50\nqty = 3\n", hint: "print(price * qty)", solution: "price = 50\nqty = 3\nprint(price * qty)" },
    { q: "印出 17 除以 5 的「商」與「餘數」，中間一個空格。", expected: "3 2", starter: "", hint: "用 // 與 %：print(17 // 5, 17 % 5)", solution: "print(17 // 5, 17 % 5)" },
    { q: "印出 2 的 10 次方。", expected: "1024", starter: "", hint: "次方是 **", solution: "print(2 ** 10)" },
    { q: "total 是 100。先 += 20，再 *= 2，最後印出 total。", expected: "240", starter: "total = 100\n", hint: "total += 20 之後 total *= 2", solution: "total = 100\ntotal += 20\ntotal *= 2\nprint(total)" },
  ],
},
{
  title: "字串操作",
  body: `<p>字串是一串字元，可以用「索引」取出某一個字，從 <strong>0</strong> 開始數；負數表示從尾巴數。</p>
<pre class="py">s = "python"
print(s[0])     # p
print(s[-1])    # n
print(s[1:4])   # yth  （切片：含頭不含尾）
print(len(s))   # 6</pre>
<p>常用的字串方法：</p>
<pre class="py">"python".upper()          # PYTHON
"PYTHON".lower()          # python
"  hi  ".strip()          # hi（去掉頭尾空白）
"a-b-c".replace("-", "+") # a+b+c
"a,b,c".split(",")        # ['a', 'b', 'c']
"na" * 3                  # nanana</pre>
${warn("字串是「不能修改」的：<code>s[0] = \"P\"</code> 會出錯。要改就產生新字串，例如 <code>s = \"P\" + s[1:]</code>。")}`,
  tasks: [
    { q: "s 是 \"python\"，印出全部大寫。", expected: "PYTHON", starter: 's = "python"\n', hint: "s.upper()", solution: 's = "python"\nprint(s.upper())' },
    { q: "s 是 \"python\"，印出第一個字、最後一個字（中間一個空格）。", expected: "p n", starter: 's = "python"\n', hint: "print(s[0], s[-1])", solution: 's = "python"\nprint(s[0], s[-1])' },
    { q: "把 \"2026/12/06\" 的斜線全換成減號再印出。", expected: "2026-12-06", starter: 'd = "2026/12/06"\n', hint: 'd.replace("/", "-")', solution: 'd = "2026/12/06"\nprint(d.replace("/", "-"))' },
    { q: "印出 \"hello\" 的長度。", expected: "5", starter: "", hint: "len()", solution: 'print(len("hello"))' },
  ],
},
{
  title: "if 條件判斷",
  body: `<p>用 <code>if</code> 讓程式依條件做不同的事。條件後面要有<strong>冒號</strong>，底下的程式要<strong>縮排</strong>（4 個空格），縮排就是 Python 判斷「屬於哪一塊」的方式。</p>
<pre class="py">score = 75
if score >= 90:
    print("優秀")
elif score >= 60:
    print("及格")
else:
    print("加油")</pre>
<p>比較運算子：<code>==</code> 等於、<code>!=</code> 不等於、<code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code>。條件會由上往下檢查，只執行第一個成立的區塊。</p>
${warn("比較「是否相等」要用兩個等號 <code>==</code>。寫成 <code>if x = 5:</code> 會出現 SyntaxError。")}
${tip("沒縮排或縮排不一致會得到 IndentationError，編輯器按 Tab 會自動補 4 個空格。")}`,
  tasks: [
    { q: "score 是 75。大於等於 60 印出「及格」，否則印出「不及格」。", expected: "及格", starter: "score = 75\n", hint: "if score >= 60:\n    print(...)\nelse:\n    print(...)", solution: 'score = 75\nif score >= 60:\n    print("及格")\nelse:\n    print("不及格")' },
    { q: "n 是 7。如果是偶數印「偶數」，否則印「奇數」。", expected: "奇數", starter: "n = 7\n", hint: "n % 2 == 0 代表偶數", solution: 'n = 7\nif n % 2 == 0:\n    print("偶數")\nelse:\n    print("奇數")' },
    { q: "score 是 82。90 以上印 A、80 以上印 B、60 以上印 C，其餘印 D。", expected: "B", starter: "score = 82\n", hint: "if / elif / elif / else 由高到低檢查", solution: 'score = 82\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelif score >= 60:\n    print("C")\nelse:\n    print("D")' },
  ],
},
{
  title: "and、or、not 與 in",
  body: `<p>條件可以組合：</p>
<pre class="py">age = 15
has_ticket = True

print(age >= 12 and has_ticket)   # True：兩邊都成立才成立
print(age < 10 or age > 60)       # False：只要一邊成立就成立
print(not has_ticket)             # False：反過來</pre>
<p><code>in</code> 用來檢查「有沒有包含」，字串與清單都能用：</p>
<pre class="py">print("a" in "banana")        # True
print("x" not in "banana")     # True

if age >= 12 and has_ticket:
    print("可以入場")</pre>
${tip("數字可以連著比：<code>10 &lt;= age &lt;= 18</code> 等於 <code>age &gt;= 10 and age &lt;= 18</code>。")}`,
  tasks: [
    { q: "age 是 15、has_ticket 是 True。兩個條件都成立就印「可以入場」，否則印「不能入場」。", expected: "可以入場", starter: "age = 15\nhas_ticket = True\n", hint: "if age >= 12 and has_ticket:", solution: 'age = 15\nhas_ticket = True\nif age >= 12 and has_ticket:\n    print("可以入場")\nelse:\n    print("不能入場")' },
    { q: "印出 \"a\" 是否在 \"banana\" 裡面（直接印布林值）。", expected: "True", starter: "", hint: 'print("a" in "banana")', solution: 'print("a" in "banana")' },
    { q: "day 是 \"Sat\"。如果 day 是 \"Sat\" 或 \"Sun\" 印「週末」，否則印「上班日」。", expected: "週末", starter: 'day = "Sat"\n', hint: 'day == "Sat" or day == "Sun"，或 day in ["Sat", "Sun"]', solution: 'day = "Sat"\nif day == "Sat" or day == "Sun":\n    print("週末")\nelse:\n    print("上班日")' },
  ],
},
{
  title: "list 清單",
  body: `<p>list 用中括號 <code>[ ]</code> 放很多筆資料，順序固定、可以修改，索引一樣從 0 開始。</p>
<pre class="py">fruits = ["蘋果", "香蕉"]
fruits.append("橘子")      # 加到最後
fruits.insert(0, "草莓")   # 插到指定位置
fruits.remove("香蕉")      # 移除第一個符合的
print(fruits)              # ['草莓', '蘋果', '橘子']
print(fruits[0], fruits[-1], len(fruits))</pre>
<p>其他常用：<code>sorted(nums)</code> 排序、<code>sum(nums)</code> 加總、<code>max(nums)</code> 最大值、<code>min(nums)</code> 最小值。</p>
<pre class="py">nums = [3, 1, 2]
print(sorted(nums), sum(nums), max(nums))   # [1, 2, 3] 6 3</pre>
${warn("索引超出範圍會出現 IndexError：只有 3 個元素時最大索引是 2，<code>nums[3]</code> 就會錯。")}`,
  tasks: [
    { q: "fruits 有「蘋果」「香蕉」。加入「橘子」後印出整個清單。", expected: "['蘋果', '香蕉', '橘子']", starter: 'fruits = ["蘋果", "香蕉"]\n', hint: 'fruits.append("橘子")', solution: 'fruits = ["蘋果", "香蕉"]\nfruits.append("橘子")\nprint(fruits)' },
    { q: "nums 是 [3, 1, 2]。印出排序後的清單。", expected: "[1, 2, 3]", starter: "nums = [3, 1, 2]\n", hint: "sorted(nums)", solution: "nums = [3, 1, 2]\nprint(sorted(nums))" },
    { q: "scores 是 [80, 95, 70]。印出最高分與平均分（平均用 sum 和 len，中間一個空格）。", expected: "95 81.66666666666667", starter: "scores = [80, 95, 70]\n", hint: "print(max(scores), sum(scores) / len(scores))", solution: "scores = [80, 95, 70]\nprint(max(scores), sum(scores) / len(scores))" },
  ],
},
{
  title: "for 迴圈",
  body: `<p><code>for</code> 會把清單（或範圍）裡的東西一個一個拿出來，重複執行縮排內的程式。</p>
<pre class="py">for i in range(1, 4):
    print("第", i, "次")

for f in ["蘋果", "香蕉"]:
    print("我喜歡", f)</pre>
<p><code>range(a, b)</code> 產生 a 到 b-1；<code>range(5)</code> 是 0 到 4；<code>range(0, 10, 2)</code> 每次加 2。</p>
<p>經典用法：累加。先準備一個變數，在迴圈裡不斷更新。</p>
<pre class="py">total = 0
for n in range(1, 6):
    total += n
print(total)   # 15</pre>
${warn("<code>range(1, 5)</code> 不包含 5！想要 1 到 5 要寫 <code>range(1, 6)</code>。另外，累加的 <code>total = 0</code> 要放在迴圈外面。")}`,
  tasks: [
    { q: "用 for 迴圈印出 1 到 5，每個數字一行。", expected: "1\n2\n3\n4\n5", starter: "", hint: "range(1, 6)", solution: "for i in range(1, 6):\n    print(i)" },
    { q: "計算 1 + 2 + … + 10 的總和並印出。", expected: "55", starter: "total = 0\n", hint: "在迴圈裡 total += n，迴圈結束後再 print", solution: "total = 0\nfor n in range(1, 11):\n    total += n\nprint(total)" },
    { q: "走訪清單，每個水果印一行：我喜歡 ○○。", expected: "我喜歡 蘋果\n我喜歡 香蕉", starter: 'fruits = ["蘋果", "香蕉"]\n', hint: "for f in fruits:", solution: 'fruits = ["蘋果", "香蕉"]\nfor f in fruits:\n    print("我喜歡", f)' },
    { q: "印出 1 到 10 之間所有偶數，每個一行。", expected: "2\n4\n6\n8\n10", starter: "", hint: "range(2, 11, 2)，或用 if n % 2 == 0", solution: "for n in range(2, 11, 2):\n    print(n)" },
  ],
},
{
  title: "while 迴圈",
  body: `<p>當你<strong>不知道要重複幾次</strong>，只知道「什麼時候停」，就用 <code>while</code>：條件成立就一直重複。</p>
<pre class="py">count = 3
while count > 0:
    print(count)
    count -= 1      # 一定要改變條件，不然會無限執行
print("發射！")</pre>
<p><code>break</code> 可以立刻跳出迴圈，<code>continue</code> 跳過這一輪直接進入下一輪。</p>
<pre class="py">for n in range(1, 10):
    if n == 4:
        break
    print(n)       # 只會印 1 2 3</pre>
${warn("忘了更新變數會造成無限迴圈（程式停不下來）。本頁的執行環境若卡住，重新整理網頁即可。")}`,
  tasks: [
    { q: "倒數：每行印出 3、2、1，最後再印「發射！」", expected: "3\n2\n1\n發射！", starter: "count = 3\n", hint: "while count > 0: 印出 count，然後 count -= 1", solution: 'count = 3\nwhile count > 0:\n    print(count)\n    count -= 1\nprint("發射！")' },
    { q: "total 從 0 開始，n 從 1 開始，用 while 一直加到總和大於 20 為止，印出總和。", expected: "21", starter: "total = 0\nn = 1\n", hint: "while total <= 20: total += n; n += 1", solution: "total = 0\nn = 1\nwhile total <= 20:\n    total += n\n    n += 1\nprint(total)" },
    { q: "用 for 印出 1 開始的數字，遇到 4 就用 break 停止（只印 1、2、3，各一行）。", expected: "1\n2\n3", starter: "", hint: "if n == 4: break", solution: "for n in range(1, 10):\n    if n == 4:\n        break\n    print(n)" },
  ],
},
{
  title: "dict 字典",
  body: `<p>dict 用「鍵 → 值」存資料，像一本通訊錄：用名字（鍵）查內容（值）。</p>
<pre class="py">student = {"name": "小明", "age": 12}
print(student["name"])        # 小明
student["age"] = 13           # 修改
student["class"] = "A"        # 新增
print(student.get("phone", "未填"))   # 查不到時給預設值，不會出錯
print(len(student))</pre>
<p>用 <code>.items()</code> 同時走訪鍵與值：</p>
<pre class="py">for k, v in student.items():
    print(k, "=", v)</pre>
${warn("用不存在的鍵取值會出現 KeyError。不確定有沒有時用 <code>.get()</code>，或先用 <code>\"key\" in d</code> 檢查。")}`,
  tasks: [
    { q: "印出 student 的 name。", expected: "小明", starter: 'student = {"name": "小明", "age": 12}\n', hint: 'student["name"]', solution: 'student = {"name": "小明", "age": 12}\nprint(student["name"])' },
    { q: "把 student 的 age 改成 13，再新增 city 是「嘉義」，最後印出整個 dict。", expected: "{'name': '小明', 'age': 13, 'city': '嘉義'}", starter: 'student = {"name": "小明", "age": 12}\n', hint: 'student["age"] = 13，student["city"] = "嘉義"', solution: 'student = {"name": "小明", "age": 12}\nstudent["age"] = 13\nstudent["city"] = "嘉義"\nprint(student)' },
    { q: "price 是各商品價格。用 for 與 .items() 印出每一行：商品 價格（例：蘋果 30）", expected: "蘋果 30\n茶 25", starter: 'price = {"蘋果": 30, "茶": 25}\n', hint: "for name, p in price.items():", solution: 'price = {"蘋果": 30, "茶": 25}\nfor name, p in price.items():\n    print(name, p)' },
  ],
},
{
  title: "函式",
  body: `<p>函式是可重複使用的小工具：用 <code>def</code> 定義，括號裡是「參數」，用 <code>return</code> 把結果交回來。</p>
<pre class="py">def double(x):
    return x * 2

print(double(4))    # 8
print(double(10))   # 20</pre>
<p>參數可以有預設值，也可以有多個：</p>
<pre class="py">def greet(name, mark="!"):
    return "哈囉，" + name + mark

print(greet("小美"))        # 哈囉，小美!
print(greet("小美", "？"))   # 哈囉，小美？</pre>
${warn("<code>print</code> 只是顯示，不會把值交回去；要拿到結果做後續運算，函式裡要用 <code>return</code>。另外，定義完函式後要「呼叫」它才會執行。")}
${tip("函式裡新建的變數只在函式內有效（區域變數），外面看不到。")}`,
  tasks: [
    { q: "寫函式 add(a, b) 回傳兩數相加，然後印出 add(3, 4)。", expected: "7", starter: "def add(a, b):\n    \n\n", hint: "def 那行最後要有冒號，return 要縮排。", solution: "def add(a, b):\n    return a + b\n\nprint(add(3, 4))" },
    { q: "寫函式 is_even(n)：偶數回傳 True，否則 False。印出 is_even(10) 和 is_even(7)，各一行。", expected: "True\nFalse", starter: "def is_even(n):\n    \n\n", hint: "return n % 2 == 0", solution: "def is_even(n):\n    return n % 2 == 0\n\nprint(is_even(10))\nprint(is_even(7))" },
    { q: "寫函式 average(nums) 回傳平均值，印出 average([80, 90, 100])。", expected: "90.0", starter: "def average(nums):\n    \n\n", hint: "sum(nums) / len(nums)", solution: "def average(nums):\n    return sum(nums) / len(nums)\n\nprint(average([80, 90, 100]))" },
  ],
},
{
  title: "綜合挑戰",
  body: `<p>把學過的東西組合起來：變數、判斷、迴圈、清單、函式。</p>
<p><strong>FizzBuzz</strong> 是經典面試題：從 1 數到 15，遇到 3 的倍數印 <code>Fizz</code>，5 的倍數印 <code>Buzz</code>，同時是 3 和 5 的倍數印 <code>FizzBuzz</code>，其他印數字本身。</p>
<p>思考方式：先寫「最特殊」的情況（15 的倍數），再寫其他。順序錯了，<code>FizzBuzz</code> 就永遠印不出來。</p>
${tip("卡住時先把大問題拆小：怎麼走訪 1~15？怎麼判斷倍數？怎麼印出？一步一步驗證，再合起來。")}
<p>全部做完後，可以回頭用「請 AI 檢查」看看有沒有更簡潔的寫法。</p>`,
  tasks: [
    { q: "FizzBuzz：從 1 到 15，依規則每個結果一行。", expected: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", starter: "", hint: "先判斷 n % 15 == 0，再 n % 3，再 n % 5，最後 else。", solution: 'for n in range(1, 16):\n    if n % 15 == 0:\n        print("FizzBuzz")\n    elif n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")\n    else:\n        print(n)' },
    { q: "寫函式 count_vowels(s) 回傳字串裡 a、e、i、o、u 的個數。印出 count_vowels(\"banana\")。", expected: "3", starter: "def count_vowels(s):\n    \n\n", hint: "for ch in s: if ch in \"aeiou\": 計數 +1", solution: 'def count_vowels(s):\n    count = 0\n    for ch in s:\n        if ch in "aeiou":\n            count += 1\n    return count\n\nprint(count_vowels("banana"))' },
    { q: "scores 是各人成績的 dict。用迴圈找出最高分的人名並印出。", expected: "小美", starter: 'scores = {"小明": 80, "小美": 95, "阿華": 70}\n', hint: "用變數記住目前最高分與人名，走訪時比較更新。", solution: 'scores = {"小明": 80, "小美": 95, "阿華": 70}\nbest_name = ""\nbest = -1\nfor name, s in scores.items():\n    if s > best:\n        best = s\n        best_name = name\nprint(best_name)' },
  ],
},
];
