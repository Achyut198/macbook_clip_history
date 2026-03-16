import { app as U, systemPreferences as Qt, nativeImage as xt, Tray as zt, globalShortcut as k, ipcMain as X, clipboard as F, BrowserWindow as Ft, Menu as Xt, screen as bt } from "electron";
import O from "path";
import { fileURLToPath as $t } from "url";
import qt, { exec as Jt, execSync as te } from "child_process";
import mt from "fs";
import ee from "util";
import ne from "os";
function re(r) {
  return r && r.__esModule && Object.prototype.hasOwnProperty.call(r, "default") ? r.default : r;
}
var B = { exports: {} }, At;
function ie() {
  if (At) return B.exports;
  At = 1;
  function r(a) {
    return a.charAt(0) === "/";
  }
  function u(a) {
    var e = /^([a-zA-Z]:|[\\\/]{2}[^\\\/]+[\\\/]+[^\\\/]+)?([\\\/])?([\s\S]*?)$/, n = e.exec(a), t = n[1] || "", i = !!(t && t.charAt(1) !== ":");
    return !!(n[2] || i);
  }
  return B.exports = process.platform === "win32" ? u : r, B.exports.posix = r, B.exports.win32 = u, B.exports;
}
var nt, Dt;
function se() {
  if (Dt) return nt;
  Dt = 1;
  var r = ee, u = O, a = qt.spawn, e = "HKLM", n = "HKCU", t = "HKCR", i = "HKU", s = "HKCC", d = [e, n, t, i, s], m = "REG_SZ", g = "REG_MULTI_SZ", _ = "REG_EXPAND_SZ", R = "REG_DWORD", D = "REG_QWORD", q = "REG_BINARY", gt = "REG_NONE", wt = [m, g, _, R, D, q, gt], Yt = "", jt = /(\\[a-zA-Z0-9_\s]+)*/, Bt = /^(HKEY_LOCAL_MACHINE|HKEY_CURRENT_USER|HKEY_CLASSES_ROOT|HKEY_USERS|HKEY_CURRENT_CONFIG)(.*)$/, _t = /^(.*)\s(REG_SZ|REG_MULTI_SZ|REG_EXPAND_SZ|REG_DWORD|REG_QWORD|REG_BINARY|REG_NONE)\s+([^\s].*)$/;
  function V(y, o) {
    if (!(this instanceof V))
      return new V(y, o);
    Error.captureStackTrace(this, V), this.__defineGetter__("name", function() {
      return V.name;
    }), this.__defineGetter__("message", function() {
      return y;
    }), this.__defineGetter__("code", function() {
      return o;
    });
  }
  r.inherits(V, Error);
  function C(y) {
    var o = { stdout: "", stderr: "" };
    return y.stdout.on("data", function(c) {
      o.stdout += c.toString();
    }), y.stderr.on("data", function(c) {
      o.stderr += c.toString();
    }), o;
  }
  function G(y, o, c) {
    var l = c.stdout.trim(), p = c.stderr.trim(), h = r.format(`%s command exited with code %d:
%s
%s`, y, o, l, p);
    return new V(h, o);
  }
  function Zt(y) {
    if (y == "x64")
      return "64";
    if (y == "x86")
      return "32";
    throw new Error("illegal architecture: " + y + " (use x86 or x64)");
  }
  function H(y, o) {
    o && y.push("/reg:" + Zt(o));
  }
  function I() {
    return process.platform === "win32" ? u.join(process.env.windir, "system32", "reg.exe") : "REG";
  }
  function Y(y, o, c, l, p, h, f) {
    if (!(this instanceof Y))
      return new Y(y, o, c, l, p, h, f);
    var P = y, E = o, w = c, S = l, b = p, T = h, A = f;
    this.__defineGetter__("host", function() {
      return P;
    }), this.__defineGetter__("hive", function() {
      return E;
    }), this.__defineGetter__("key", function() {
      return w;
    }), this.__defineGetter__("name", function() {
      return S;
    }), this.__defineGetter__("type", function() {
      return b;
    }), this.__defineGetter__("value", function() {
      return T;
    }), this.__defineGetter__("arch", function() {
      return A;
    });
  }
  r.inherits(Y, Object);
  function v(y) {
    if (!(this instanceof v))
      return new v(y);
    var o = y || {}, c = "" + (o.host || ""), l = "" + (o.hive || e), p = "" + (o.key || ""), h = o.arch || null;
    if (this.__defineGetter__("host", function() {
      return c;
    }), this.__defineGetter__("hive", function() {
      return l;
    }), this.__defineGetter__("key", function() {
      return p;
    }), this.__defineGetter__("path", function() {
      return (c.length == 0 ? "" : "\\\\" + c + "\\") + l + p;
    }), this.__defineGetter__("arch", function() {
      return h;
    }), this.__defineGetter__("parent", function() {
      var f = p.lastIndexOf("\\");
      return new v({
        host: this.host,
        hive: this.hive,
        key: f == -1 ? "" : p.substring(0, f),
        arch: this.arch
      });
    }), d.indexOf(l) == -1)
      throw new Error("illegal hive specified.");
    if (!jt.test(p))
      throw new Error("illegal key specified.");
    if (h && h != "x64" && h != "x86")
      throw new Error("illegal architecture specified (use x86 or x64)");
  }
  return v.HKLM = e, v.HKCU = n, v.HKCR = t, v.HKU = i, v.HKCC = s, v.HIVES = d, v.REG_SZ = m, v.REG_MULTI_SZ = g, v.REG_EXPAND_SZ = _, v.REG_DWORD = R, v.REG_QWORD = D, v.REG_BINARY = q, v.REG_NONE = gt, v.REG_TYPES = wt, v.DEFAULT_VALUE = Yt, v.prototype.values = function(o) {
    if (typeof o != "function")
      throw new TypeError("must specify a callback");
    var c = ["QUERY", this.path];
    H(c, this.arch);
    var l = a(I(), c, {
      cwd: void 0,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    }), p = "", h = this, f = null, P = C(l);
    return l.on("close", function(E) {
      if (!f)
        if (E !== 0)
          o(G("QUERY", E, P), null);
        else {
          for (var w = [], S = [], b = p.split(`
`), T = 0, A = 0, L = b.length; A < L; A++) {
            var N = b[A].trim();
            N.length > 0 && (T != 0 && w.push(N), ++T);
          }
          for (var A = 0, L = w.length; A < L; A++) {
            var M = _t.exec(w[A]), z, K, j;
            M && (z = M[1].trim(), K = M[2].trim(), j = M[3], S.push(new Y(h.host, h.hive, h.key, z, K, j, h.arch)));
          }
          o(null, S);
        }
    }), l.stdout.on("data", function(E) {
      p += E.toString();
    }), l.on("error", function(E) {
      f = E, o(E);
    }), this;
  }, v.prototype.keys = function(o) {
    if (typeof o != "function")
      throw new TypeError("must specify a callback");
    var c = ["QUERY", this.path];
    H(c, this.arch);
    var l = a(I(), c, {
      cwd: void 0,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    }), p = "", h = this, f = null, P = C(l);
    return l.on("close", function(E) {
      f || E !== 0 && o(G("QUERY", E, P), null);
    }), l.stdout.on("data", function(E) {
      p += E.toString();
    }), l.stdout.on("end", function() {
      for (var E = [], w = [], S = p.split(`
`), b = 0, T = S.length; b < T; b++) {
        var A = S[b].trim();
        A.length > 0 && E.push(A);
      }
      for (var b = 0, T = E.length; b < T; b++) {
        var L = Bt.exec(E[b]), N;
        L && (L[1], N = L[2], N && N !== h.key && w.push(new v({
          host: h.host,
          hive: h.hive,
          key: N,
          arch: h.arch
        })));
      }
      o(null, w);
    }), l.on("error", function(E) {
      f = E, o(E);
    }), this;
  }, v.prototype.get = function(o, c) {
    if (typeof c != "function")
      throw new TypeError("must specify a callback");
    var l = ["QUERY", this.path];
    o == "" ? l.push("/ve") : l = l.concat(["/v", o]), H(l, this.arch);
    var p = a(I(), l, {
      cwd: void 0,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    }), h = "", f = this, P = null, E = C(p);
    return p.on("close", function(w) {
      if (!P)
        if (w !== 0)
          c(G("QUERY", w, E), null);
        else {
          for (var S = [], b = null, T = h.split(`
`), A = 0, L = 0, N = T.length; L < N; L++) {
            var M = T[L].trim();
            M.length > 0 && (A != 0 && S.push(M), ++A);
          }
          var z = S[S.length - 1] || "", K = _t.exec(z), j, Rt, Pt;
          K && (j = K[1].trim(), Rt = K[2].trim(), Pt = K[3], b = new Y(f.host, f.hive, f.key, j, Rt, Pt, f.arch)), c(null, b);
        }
    }), p.stdout.on("data", function(w) {
      h += w.toString();
    }), p.on("error", function(w) {
      P = w, c(w);
    }), this;
  }, v.prototype.set = function(o, c, l, p) {
    if (typeof p != "function")
      throw new TypeError("must specify a callback");
    if (wt.indexOf(c) == -1)
      throw Error("illegal type specified.");
    var h = ["ADD", this.path];
    o == "" ? h.push("/ve") : h = h.concat(["/v", o]), h = h.concat(["/t", c, "/d", l, "/f"]), H(h, this.arch);
    var f = a(I(), h, {
      cwd: void 0,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    }), P = null, E = C(f);
    return f.on("close", function(w) {
      P || p(w !== 0 ? G("ADD", w, E) : null);
    }), f.stdout.on("data", function(w) {
    }), f.on("error", function(w) {
      P = w, p(w);
    }), this;
  }, v.prototype.remove = function(o, c) {
    if (typeof c != "function")
      throw new TypeError("must specify a callback");
    var l = o ? ["DELETE", this.path, "/f", "/v", o] : ["DELETE", this.path, "/f", "/ve"];
    H(l, this.arch);
    var p = a(I(), l, {
      cwd: void 0,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    }), h = null, f = C(p);
    return p.on("close", function(P) {
      h || (P !== 0 ? c(G("DELETE", P, f), null) : c(null));
    }), p.stdout.on("data", function(P) {
    }), p.on("error", function(P) {
      h = P, c(P);
    }), this;
  }, v.prototype.clear = function(o) {
    if (typeof o != "function")
      throw new TypeError("must specify a callback");
    var c = ["DELETE", this.path, "/f", "/va"];
    H(c, this.arch);
    var l = a(I(), c, {
      cwd: void 0,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    }), p = null, h = C(l);
    return l.on("close", function(f) {
      p || (f !== 0 ? o(G("DELETE", f, h), null) : o(null));
    }), l.stdout.on("data", function(f) {
    }), l.on("error", function(f) {
      p = f, o(f);
    }), this;
  }, v.prototype.erase = v.prototype.clear, v.prototype.destroy = function(o) {
    if (typeof o != "function")
      throw new TypeError("must specify a callback");
    var c = ["DELETE", this.path, "/f"];
    H(c, this.arch);
    var l = a(I(), c, {
      cwd: void 0,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    }), p = null, h = C(l);
    return l.on("close", function(f) {
      p || (f !== 0 ? o(G("DELETE", f, h), null) : o(null));
    }), l.stdout.on("data", function(f) {
    }), l.on("error", function(f) {
      p = f, o(f);
    }), this;
  }, v.prototype.create = function(o) {
    if (typeof o != "function")
      throw new TypeError("must specify a callback");
    var c = ["ADD", this.path, "/f"];
    H(c, this.arch);
    var l = a(I(), c, {
      cwd: void 0,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    }), p = null, h = C(l);
    return l.on("close", function(f) {
      p || (f !== 0 ? o(G("ADD", f, h), null) : o(null));
    }), l.stdout.on("data", function(f) {
    }), l.on("error", function(f) {
      p = f, o(f);
    }), this;
  }, v.prototype.keyExists = function(o) {
    return this.values(function(c, l) {
      if (c)
        return c.code == 1 ? o(null, !1) : o(c);
      o(null, !0);
    }), this;
  }, v.prototype.valueExists = function(o, c) {
    return this.get(o, function(l, p) {
      if (l)
        return l.code == 1 ? c(null, !1) : c(l);
      c(null, !0);
    }), this;
  }, nt = v, nt;
}
var rt, St;
function ae() {
  if (St) return rt;
  St = 1;
  var r, u, a, e;
  return u = mt, a = O, r = se(), e = new r({
    hive: r.HKCU,
    key: "\\Software\\Microsoft\\Windows\\CurrentVersion\\Run"
  }), rt = {
    /* Public */
    enable: function(n) {
      var t, i, s;
      return t = n.appName, i = n.appPath, s = n.isHiddenOnLaunch, new Promise(function(d, m) {
        var g, _, R, D;
        return _ = i, g = "", D = a.join(a.dirname(process.execPath), "..", "update.exe"), ((R = process.versions) != null ? R.electron : void 0) != null && u.existsSync(D) ? (_ = D, g = ' --processStart "' + a.basename(process.execPath) + '"', s && (g += ' --process-start-args "--hidden"')) : s && (g += " --hidden"), e.set(t, r.REG_SZ, '"' + _ + '"' + g, function(q) {
          return q != null ? m(q) : d();
        });
      });
    },
    disable: function(n) {
      return new Promise(function(t, i) {
        return e.remove(n, function(s) {
          return s != null ? s.message.indexOf("The system was unable to find the specified registry key or value") !== -1 ? t(!1) : i(s) : t();
        });
      });
    },
    isEnabled: function(n) {
      return new Promise(function(t, i) {
        return e.get(n, function(s, d) {
          return s != null ? t(!1) : t(d != null);
        });
      });
    }
  }, rt;
}
var it = {}, st = {}, Tt;
function oe() {
  return Tt || (Tt = 1, (function(r) {
    r.parse = function(e) {
      if (e.length != 0) {
        var n = u.call({
          value: e,
          index: 0
        });
        return n;
      }
    };
    function u() {
      var e = this.value[this.index];
      switch (e) {
        case "{":
          return r.ArrayParser.call(this);
        case '"':
          return r.StringParser.call(this);
        case "a":
          if (this.value.substring(this.index, this.index + 5) == "alias")
            return r.AliasParser.call(this);
          break;
        case "«":
          if (this.value.substring(this.index, this.index + 5) == "«data")
            return r.DataParser.call(this);
          break;
      }
      return isNaN(e) ? r.UndefinedParser.call(this) : r.NumberParser.call(this);
    }
    r.AliasParser = function() {
      return this.index += 6, "/Volumes/" + r.StringParser.call(this).replace(/:/g, "/");
    }, r.ArrayParser = function() {
      for (var e = [], n = this.value[++this.index]; n != "}"; )
        e.push(u.call(this)), this.value[this.index] == "," && (this.index += 2), n = this.value[this.index];
      return this.index++, e;
    }, r.DataParser = function() {
      var e = r.UndefinedParser.call(this);
      e = e.substring(6, e.length - 1);
      var n = e.substring(0, 4);
      e = e.substring(4, e.length);
      for (var t = new Buffer(e.length / 2), i = 0, s = 0, d = e.length; s < d; s += 2)
        t[i++] = parseInt(e[s] + e[s + 1], 16);
      return t.type = n, t;
    }, r.NumberParser = function() {
      return Number(r.UndefinedParser.call(this));
    }, r.StringParser = function(e) {
      for (var n = "", t = ++this.index, i = this.value[t++]; i != '"'; )
        i == "\\" && (n += this.value.substring(this.index, t - 1), this.index = t++), i = this.value[t++];
      return n += this.value.substring(this.index, t - 1), this.index = t, n;
    };
    var a = /}|,|\n/;
    r.UndefinedParser = function() {
      for (var e = this.index, n = this.value[e++]; !a.test(n); )
        n = this.value[e++];
      var t = this.value.substring(this.index, e - 1);
      return this.index = e - 1, t;
    };
  })(st)), st;
}
var Lt;
function ue() {
  return Lt || (Lt = 1, (function(r) {
    var u = qt.spawn;
    r.Parsers = oe();
    var a = r.Parsers.parse;
    r.osascript = "osascript", r.execFile = function(i, s, d) {
      return Array.isArray(s) || (d = s, s = []), e(i, s, d);
    }, r.execString = function(i, s) {
      return e(i, s);
    };
    function e(t, i, s) {
      var d = !1;
      Array.isArray(i) || (s = i, i = [], d = !0), i.push("-ss"), d || i.push(t);
      var m = u(r.osascript, i);
      n(m.stdout), n(m.stderr), m.on("exit", function(g) {
        var _ = a(m.stdout.body), R;
        g && (R = new Error(m.stderr.body), R.appleScript = t, R.exitCode = g), s && s(R, _, m.stderr.body);
      }), d && (m.stdin.write(t), m.stdin.end());
    }
    function n(t) {
      t.body = "", t.setEncoding("utf8"), t.on("data", function(i) {
        t.body += i;
      });
    }
  })(it)), it;
}
var at, kt;
function Mt() {
  if (kt) return at;
  kt = 1;
  const r = ne.homedir();
  return at = (u) => {
    if (typeof u != "string")
      throw new TypeError(`Expected a string, got ${typeof u}`);
    return r ? u.replace(/^~(?=$|\/|\\)/, r) : u;
  }, at;
}
var ot, Nt;
function le() {
  if (Nt) return ot;
  Nt = 1;
  var r = O, u = mt, a = parseInt("0777", 8);
  ot = e.mkdirp = e.mkdirP = e;
  function e(n, t, i, s) {
    typeof t == "function" ? (i = t, t = {}) : (!t || typeof t != "object") && (t = { mode: t });
    var d = t.mode, m = t.fs || u;
    d === void 0 && (d = a), s || (s = null);
    var g = i || /* istanbul ignore next */
    function() {
    };
    n = r.resolve(n), m.mkdir(n, d, function(_) {
      if (!_)
        return s = s || n, g(null, s);
      switch (_.code) {
        case "ENOENT":
          if (r.dirname(n) === n) return g(_);
          e(r.dirname(n), t, function(R, D) {
            R ? g(R, D) : e(n, t, g, D);
          });
          break;
        // In the case of any other error, just see if there's a dir
        // there already.  If so, then hooray!  If not, then something
        // is borked.
        default:
          m.stat(n, function(R, D) {
            R || !D.isDirectory() ? g(_, s) : g(null, s);
          });
          break;
      }
    });
  }
  return e.sync = function n(t, i, s) {
    (!i || typeof i != "object") && (i = { mode: i });
    var d = i.mode, m = i.fs || u;
    d === void 0 && (d = a), s || (s = null), t = r.resolve(t);
    try {
      m.mkdirSync(t, d), s = s || t;
    } catch (_) {
      switch (_.code) {
        case "ENOENT":
          s = n(r.dirname(t), i, s), n(t, i, s);
          break;
        // In the case of any other error, just see if there's a dir
        // there already.  If so, then hooray!  If not, then something
        // is borked.
        default:
          var g;
          try {
            g = m.statSync(t);
          } catch {
            throw _;
          }
          if (!g.isDirectory()) throw _;
          break;
      }
    }
    return s;
  }, ot;
}
var ut, Ut;
function Kt() {
  if (Ut) return ut;
  Ut = 1;
  var r, u;
  return r = mt, u = le(), ut = {
    /* Public */
    createFile: function(a) {
      var e, n, t;
      return n = a.directory, t = a.filePath, e = a.data, new Promise(function(i, s) {
        return u(n, function(d) {
          return d != null ? s(d) : r.writeFile(t, e, function(m) {
            return m != null ? s(m) : i();
          });
        });
      });
    },
    isEnabled: function(a) {
      return new Promise(/* @__PURE__ */ (function(e) {
        return function(n, t) {
          return r.stat(a, function(i, s) {
            return i != null ? n(!1) : n(s != null);
          });
        };
      })());
    },
    removeFile: function(a) {
      return new Promise(/* @__PURE__ */ (function(e) {
        return function(n, t) {
          return r.stat(a, function(i) {
            return i != null ? n() : r.unlink(a, function(s) {
              return s != null ? t(s) : n();
            });
          });
        };
      })());
    }
  }, ut;
}
var lt, Ot;
function ce() {
  if (Ot) return lt;
  Ot = 1;
  var r, u, a, e = [].indexOf || function(n) {
    for (var t = 0, i = this.length; t < i; t++)
      if (t in this && this[t] === n) return t;
    return -1;
  };
  return r = ue(), a = Mt(), u = Kt(), lt = {
    /* Public */
    enable: function(n) {
      var t, i, s, d, m, g, _, R, D;
      return t = n.appName, i = n.appPath, d = n.isHiddenOnLaunch, g = n.mac, g.useLaunchAgent ? (_ = [i], d && _.push("--hidden"), R = _.map(function(q) {
        return "    <string>" + q + "</string>";
      }).join(`
`), s = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>` + t + `</string>
  <key>ProgramArguments</key>
  <array>
  ` + R + `
  </array>
  <key>RunAtLoad</key>
  <true/>
</dict>
</plist>`, u.createFile({
        data: s,
        directory: this.getDirectory(),
        filePath: this.getFilePath(t)
      })) : (m = d ? "true" : "false", D = '{path:"' + i + '", hidden:' + m + ', name:"' + t + '"}', this.execApplescriptCommand("make login item at end with properties " + D));
    },
    disable: function(n, t) {
      return t.useLaunchAgent ? u.removeFile(this.getFilePath(n)) : this.execApplescriptCommand('delete login item "' + n + '"');
    },
    isEnabled: function(n, t) {
      return t.useLaunchAgent ? u.isEnabled(this.getFilePath(n)) : this.execApplescriptCommand("get the name of every login item").then(function(i) {
        return i != null && e.call(i, n) >= 0;
      });
    },
    /* Private */
    execApplescriptCommand: function(n) {
      return new Promise(function(t, i) {
        return r.execString('tell application "System Events" to ' + n, function(s, d) {
          return s != null ? i(s) : t(d);
        });
      });
    },
    getDirectory: function() {
      return a("~/Library/LaunchAgents/");
    },
    getFilePath: function(n) {
      return "" + this.getDirectory() + n + ".plist";
    }
  }, lt;
}
var ct, Ct;
function fe() {
  if (Ct) return ct;
  Ct = 1;
  var r, u;
  return u = Mt(), r = Kt(), ct = {
    /* Public */
    enable: function(a) {
      var e, n, t, i, s;
      return e = a.appName, n = a.appPath, s = a.isHiddenOnLaunch, i = s ? " --hidden" : "", t = `[Desktop Entry]
Type=Application
Version=1.0
Name=` + e + `
Comment=` + e + `startup script
Exec=` + n + i + `
StartupNotify=false
Terminal=false`, r.createFile({
        data: t,
        directory: this.getDirectory(),
        filePath: this.getFilePath(e)
      });
    },
    disable: function(a) {
      return r.removeFile(this.getFilePath(a));
    },
    isEnabled: function(a) {
      return r.isEnabled(this.getFilePath(a));
    },
    /* Private */
    getDirectory: function() {
      return u("~/.config/autostart/");
    },
    getFilePath: function(a) {
      return "" + this.getDirectory() + a + ".desktop";
    }
  }, ct;
}
var ft, Gt;
function pe() {
  if (Gt) return ft;
  Gt = 1;
  var r, u = function(a, e) {
    return function() {
      return a.apply(e, arguments);
    };
  };
  return r = ie(), ft = (function() {
    function a(e) {
      var n, t, i, s, d;
      if (i = e.name, n = e.isHidden, t = e.mac, s = e.path, this.fixOpts = u(this.fixOpts, this), this.isEnabled = u(this.isEnabled, this), this.disable = u(this.disable, this), this.enable = u(this.enable, this), i == null)
        throw new Error("You must specify a name");
      if (this.opts = {
        appName: i,
        isHiddenOnLaunch: n ?? !1,
        mac: t ?? {}
      }, d = typeof process < "u" && process !== null ? process.versions : void 0, s != null) {
        if (!r(s))
          throw new Error("path must be absolute");
        this.opts.appPath = s;
      } else if (d != null && (d.nw != null || d["node-webkit"] != null || d.electron != null))
        this.opts.appPath = process.execPath;
      else
        throw new Error("You must give a path (this is only auto-detected for NW.js and Electron apps)");
      if (this.fixOpts(), this.api = null, /^win/.test(process.platform))
        this.api = ae();
      else if (/darwin/.test(process.platform))
        this.api = ce();
      else if (/linux/.test(process.platform) || /freebsd/.test(process.platform))
        this.api = fe();
      else
        throw new Error("Unsupported platform");
    }
    return a.prototype.enable = function() {
      return this.api.enable(this.opts);
    }, a.prototype.disable = function() {
      return this.api.disable(this.opts.appName, this.opts.mac);
    }, a.prototype.isEnabled = function() {
      return this.api.isEnabled(this.opts.appName, this.opts.mac);
    }, a.prototype.fixMacExecPath = function(e, n) {
      return e = e.replace(/(^.+?[^\/]+?\.app)\/Contents\/(Frameworks\/((\1|[^\/]+?) Helper)\.app\/Contents\/MacOS\/\3|MacOS\/Electron)/, "$1"), n.useLaunchAgent || (e = e.replace(/\.app\/Contents\/MacOS\/[^\/]*$/, ".app")), e;
    }, a.prototype.fixOpts = function() {
      var e;
      if (this.opts.appPath = this.opts.appPath.replace(/\/$/, ""), /darwin/.test(process.platform) && (this.opts.appPath = this.fixMacExecPath(this.opts.appPath, this.opts.mac)), this.opts.appPath.indexOf("/") !== -1 ? (e = this.opts.appPath.split("/"), this.opts.appName = e[e.length - 1]) : this.opts.appPath.indexOf("\\") !== -1 && (e = this.opts.appPath.split("\\"), this.opts.appName = e[e.length - 1], this.opts.appName = this.opts.appName.substr(0, this.opts.appName.length - 4)), /darwin/.test(process.platform) && this.opts.appName.indexOf(".app", this.opts.appName.length - 4) !== -1)
        return this.opts.appName = this.opts.appName.substr(0, this.opts.appName.length - 4);
    }, a;
  })(), ft;
}
var he = pe();
const de = /* @__PURE__ */ re(he), Et = O.dirname($t(import.meta.url)), dt = process.env.VITE_DEV_SERVER_URL, vt = !!dt;
let x = null, pt = null, W = [], $ = "", J = !1, Wt = "", tt = !1, yt = !1;
const Z = new de({
  name: "ClipHistory",
  isHidden: !0
});
function ve() {
  return vt ? O.join(Et, "..", "electron", "preload.cjs") : O.join(process.resourcesPath, "electron", "preload.cjs");
}
function Q(r, u) {
  if (!yt || !x || x.isDestroyed()) return;
  const a = x.webContents;
  if (!(!a || a.isDestroyed()))
    try {
      a.send(r, u);
    } catch {
    }
}
function ye() {
  setInterval(() => {
    if (!J)
      try {
        const u = te("lsappinfo info -only name `lsappinfo front`", {
          timeout: 500,
          encoding: "utf-8"
        }).trim().match(/"LSDisplayName"\s*=\s*"(.+)"/);
        u && u[1] && u[1] !== "Electron" && u[1] !== "CopyClip" && u[1] !== "ClipHistory" && (Wt = u[1]);
      } catch {
      }
  }, 300);
}
function me() {
  if (!tt) {
    tt = !0;
    try {
      k.register("Up", () => Q("nav-key", "up")), k.register("Down", () => Q("nav-key", "down")), k.register("Return", () => Q("nav-key", "enter")), k.register("Escape", () => et());
    } catch {
    }
  }
}
function Vt() {
  if (tt) {
    tt = !1;
    try {
      k.unregister("Up"), k.unregister("Down"), k.unregister("Return"), k.unregister("Escape");
    } catch {
    }
  }
}
function Ht() {
  x = new Ft({
    width: 400,
    height: 600,
    show: !1,
    frame: !1,
    transparent: !0,
    resizable: !1,
    skipTaskbar: !0,
    alwaysOnTop: !0,
    webPreferences: {
      preload: ve(),
      nodeIntegration: !1,
      contextIsolation: !0
    }
  }), x.setVisibleOnAllWorkspaces(!0, { visibleOnFullScreen: !0 }), dt ? x.loadURL(dt) : x.loadFile(O.join(Et, "../dist/index.html")), x.webContents.on("did-finish-load", () => {
    yt = !0;
  }), x.webContents.on("did-start-loading", () => {
    yt = !1;
  }), x.on("blur", () => {
    J || et();
  });
}
function et() {
  x && x.isVisible() && (x.hide(), Vt());
}
function It() {
  if (x.isVisible())
    et();
  else {
    const r = bt.getCursorScreenPoint(), u = bt.getDisplayNearestPoint(r), a = 400, e = 600;
    let n = r.x + 10, t = r.y + 10;
    n + a > u.bounds.x + u.bounds.width && (n = r.x - a - 10), t + e > u.bounds.y + u.bounds.height && (t = r.y - e - 10), x.setPosition(Math.round(n), Math.round(t)), x.show(), me(), Q("clipboard-update", W);
  }
}
let ht = "";
function Ee() {
  $ = F.readText() || "";
  const r = F.readImage();
  r && !r.isEmpty() && (ht = r.toDataURL()), setInterval(() => {
    const a = F.availableFormats().some((i) => i.startsWith("image/")), e = F.readText() || "", n = e !== $;
    n && ($ = e);
    let t = !1;
    if (a) {
      const i = F.readImage();
      if (i && !i.isEmpty()) {
        const s = i.toDataURL();
        s !== ht && (ht = s, W.unshift({
          id: Date.now().toString(),
          type: "image",
          dataUrl: s,
          timestamp: Date.now()
        }), t = !0);
      }
    }
    if (!t && n && e.trim() !== "") {
      const i = F.readHTML() || "";
      W.unshift({
        id: Date.now().toString(),
        type: i && i.length > e.length ? "richtext" : "text",
        text: e,
        html: i || void 0,
        timestamp: Date.now()
      }), t = !0;
    }
    t && (W.length > 50 && W.pop(), Q("clipboard-update", W));
  }, 500);
}
U.whenReady().then(async () => {
  U.dock && U.dock.hide(), Qt.isTrustedAccessibilityClient(!0);
  try {
    await Z.isEnabled() || await Z.enable();
  } catch {
  }
  Ht(), Ee(), ye();
  const r = vt ? O.join(Et, "..", "build", "tray-icon.png") : O.join(process.resourcesPath, "tray-icon.png"), u = xt.createFromPath(r).resize({ width: 18, height: 18 });
  pt = new zt(u), pt.setToolTip("ClipHistory - ⌘⇧V"), (async () => {
    const e = await Z.isEnabled().catch(() => !1), n = Xt.buildFromTemplate([
      { label: "Show History (⌘⇧V)", click: () => It() },
      { type: "separator" },
      {
        label: "Start at Login",
        type: "checkbox",
        checked: e,
        click: async (t) => {
          t.checked ? await Z.enable() : await Z.disable();
        }
      },
      { type: "separator" },
      { label: "Quit ClipHistory", click: () => U.quit() }
    ]);
    pt.setContextMenu(n);
  })(), k.register("CommandOrControl+Shift+V", () => It()), X.handle("get-clipboard-history", () => W), X.on("paste-item", (e, n) => {
    const t = Wt;
    if (J = !0, Vt(), n.type === "image") {
      const i = xt.createFromDataURL(n.dataUrl);
      F.writeImage(i);
    } else
      F.writeText(n.text), $ = n.text;
    x.hide(), setTimeout(() => {
      let i;
      t ? i = `osascript -e 'tell application "${t}" to activate' -e 'delay 0.2' -e 'tell application "System Events" to keystroke "v" using command down'` : i = `osascript -e 'tell application "System Events" to keystroke "v" using command down'`, Jt(i, (s) => {
        J = !1, s && vt && console.error("Paste failed:", s.message);
      });
    }, 200);
  }), X.on("close-window", () => {
    et();
  }), X.on("quit-app", () => {
    U.quit();
  }), U.on("activate", () => {
    Ft.getAllWindows().length === 0 && Ht();
  });
});
U.on("window-all-closed", () => {
  process.platform !== "darwin" && U.quit();
});
U.on("will-quit", () => {
  k.unregisterAll();
});
