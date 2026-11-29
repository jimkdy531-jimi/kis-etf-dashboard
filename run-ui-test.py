#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""현황판 화면 점검 실행기 (quickjs) — node 없이도 ui-test.js 를 돌린다.

    python3 run-ui-test.py
"""
import os
import sys

try:
    import quickjs
except ImportError:
    print("quickjs 모듈이 없습니다. (pip install quickjs)")
    sys.exit(2)

HERE = os.path.dirname(os.path.abspath(__file__))

# quickjs 에는 Intl 이 없어 toLocaleString 이 천단위 구분을 못 한다 → 브라우저와 같게 맞춘다
POLYFILL = r"""
var print = function (s) { __print(String(s)); };
if (typeof Intl === 'undefined') {
  var __group = function (n) {
    var s = String(n), sign = '';
    if (s.charAt(0) === '-') { sign = '-'; s = s.slice(1); }
    var parts = s.split('.');
    var int = parts[0], out = '', c = 0;
    for (var i = int.length - 1; i >= 0; i--) {
      out = int.charAt(i) + out;
      c++;
      if (c % 3 === 0 && i > 0) out = ',' + out;
    }
    return sign + out + (parts.length > 1 ? '.' + parts[1] : '');
  };
  Number.prototype.toLocaleString = function () { return __group(this); };
}
var window = (typeof window !== 'undefined') ? window : {};
var __failed = 0;
"""


def main():
    with open(os.path.join(HERE, "app.js"), encoding="utf-8") as f:
        app = f.read()
    with open(os.path.join(HERE, "ui-test.js"), encoding="utf-8") as f:
        test = f.read()
    ctx = quickjs.Context()
    ctx.add_callable("__print", lambda s: print(s))
    ctx.eval(POLYFILL)
    ctx.eval(app)
    ctx.eval(test)
    failed = ctx.eval("__failed")
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
