import { DurableObject } from "cloudflare:workers";
import { baoLark } from "./lark.js";
import { MAX_NGUOI, MAX_SIG, lamSachCid, lamSachSig, lamSachDm, lamSachTen, lamSachMau, lamSachNv, lamSachTuoi, lamSachBo, laMaGiaoVien, lamSachChat, kep, gocQuay } from "./giao-thuc.js";

// Một phòng (một tầng, một bản sao) tối đa MAX_NGUOI người.
// Vị trí không chuyển tiếp từng gói: gom lại và gửi mỗi 200 ms để tải không tăng theo bình phương số người.
export class Phong extends DurableObject {
  dirty = false;

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Cần WebSocket", { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    if (this.ctx.getWebSockets().length >= MAX_NGUOI) {
      server.accept();
      server.send(JSON.stringify({ t: "full" }));
      server.close(1000, "phong day");
      return new Response(null, { status: 101, webSocket: client });
    }
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id: crypto.randomUUID().slice(0, 8), name: "Khách", color: 0, av: 0, tuoi: 0, bo: "", gv: false, x: 0, z: 7, r: 0, in: false, lc: 0 });
    return new Response(null, { status: 101, webSocket: client });
  }

  pub(a) { return { id: a.id, name: a.name, color: a.color, av: a.av | 0, tuoi: a.tuoi | 0, bo: a.bo || "", gv: !!a.gv, x: a.x, z: a.z, r: a.r }; }

  guiTatCa(obj, boQua) {
    const s = JSON.stringify(obj);
    for (const w of this.ctx.getWebSockets()) {
      if (w === boQua) continue;
      const a = w.deserializeAttachment();
      if (!a || !a.in) continue;
      try { w.send(s); } catch { /* kết nối đã đóng */ }
    }
  }

  async webSocketMessage(ws, data) {
    if (typeof data !== "string") return;
    // Tin bắt tay giọng nói (sig) dài hơn tin thường; các loại khác vẫn tối đa 400 ký tự.
    if (data.length > 400 && !(data.length <= MAX_SIG + 600 && data.startsWith('{"t":"sig"'))) return;
    let m;
    try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m !== "object") return;
    const a = ws.deserializeAttachment();
    if (!a) return;

    if (m.t === "hello") {
      a.name = lamSachTen(m.name);
      a.color = lamSachMau(m.color);
      a.av = lamSachNv(m.av);
      a.tuoi = lamSachTuoi(m.tuoi);
      a.bo = lamSachBo(m.bo);
      a.gv = laMaGiaoVien(m.maGv, this.env.MA_GV);   // dấu hiệu thầy cô: chỉ cấp khi mã khớp bí mật MA_GV của máy chủ
      const daVao = a.in;
      a.in = true;
      if (!daVao) a.cid = lamSachCid(m.cid);
      ws.serializeAttachment(a);
      if (!daVao) {
        // Cùng một trình duyệt mà còn kết nối cũ (điện thoại ngủ, mất mạng, mở hai cửa sổ): dọn bản cũ, người khác không thấy "hai bản" của bạn.
        if (a.cid) {
          for (const w of this.ctx.getWebSockets()) {
            if (w === ws) continue;
            const b = w.deserializeAttachment();
            if (!b || !b.in || b.cid !== a.cid) continue;
            this.guiTatCa({ t: "leave", id: b.id }, w);
            b.in = false; w.serializeAttachment(b);
            try { w.send(JSON.stringify({ t: "dup" })); w.close(4001, "mo o cua so khac"); } catch { /* đã đóng */ }
          }
        }
        const nguoiKhac = [];
        for (const w of this.ctx.getWebSockets()) {
          if (w === ws) continue;
          const b = w.deserializeAttachment();
          if (b && b.in) nguoiKhac.push(this.pub(b));
        }
        ws.send(JSON.stringify({ t: "welcome", id: a.id, gv: !!a.gv, max: MAX_NGUOI, players: nguoiKhac }));
        this.guiTatCa({ t: "join", ...this.pub(a) }, ws);
        if (nguoiKhac.length === 0) await this.baoNguoiMoi(a.name);
      } else {
        this.guiTatCa({ t: "prof", id: a.id, name: a.name, color: a.color, av: a.av, tuoi: a.tuoi | 0, bo: a.bo, gv: !!a.gv }, ws);
      }
      return;
    }
    if (!a.in) return;

    if (m.t === "sig" || m.t === "dm") {
      const now = Date.now();
      if (now - (a.sw || 0) > 10000) { a.sw = now; a.sn = 0; }   // tối đa 400 tin riêng / 10 giây (đủ để nói với 10 người cùng lúc)
      if ((a.sn = (a.sn || 0) + 1) > 400) { ws.serializeAttachment(a); return; }
      ws.serializeAttachment(a);
      const c = m.t === "sig" ? lamSachSig(m) : lamSachDm(m);
      if (!c || c.to === a.id) return;
      for (const w of this.ctx.getWebSockets()) {
        const b = w.deserializeAttachment();
        if (!b || !b.in || b.id !== c.to) continue;
        try { w.send(JSON.stringify(m.t === "sig" ? { t: "sig", from: a.id, name: a.name, d: c.d } : { t: "dm", from: a.id, name: a.name, text: c.text })); } catch { /* đã đóng */ }
        return;
      }
      if (m.t === "sig" && c.d.k === "offer") ws.send(JSON.stringify({ t: "sig", from: c.to, name: "", d: { k: "bye", why: "vang" } }));   // người kia đã rời phòng
      return;
    }
    if (m.t === "m") {
      a.x = kep(m.x); a.z = kep(m.z); a.r = gocQuay(m.r);
      ws.serializeAttachment(a);
      this.dirty = true;
      if ((await this.ctx.storage.getAlarm()) == null) await this.ctx.storage.setAlarm(Date.now() + 200);
    } else if (m.t === "chat") {
      const now = Date.now();
      if (now - a.lc < 1000) return;          // tối đa 1 tin mỗi giây
      const text = lamSachChat(m.text);
      if (!text) return;
      a.lc = now;
      ws.serializeAttachment(a);
      this.guiTatCa({ t: "chat", id: a.id, name: a.name, text }, null);
    }
  }

  // Báo Lark khi có người vào phòng đang trống, tối đa 1 tin / 10 phút / phòng (tránh ồn).
  async baoNguoiMoi(ten) {
    if (!this.env.LARK_WEBHOOK_URL) return;
    const now = Date.now();
    const last = (await this.ctx.storage.get("larkLast")) || 0;
    if (now - last < 10 * 60 * 1000) return;
    await this.ctx.storage.put("larkLast", now);
    this.ctx.waitUntil(baoLark(this.env, `🏢 ${ten} vừa vào Tòa nhà tri thức (một phòng đang trống).`));
  }

  async alarm() {
    if (!this.dirty) return;
    this.dirty = false;
    const socks = this.ctx.getWebSockets();
    const p = [];
    for (const w of socks) {
      const a = w.deserializeAttachment();
      if (a && a.in) p.push([a.id, Math.round(a.x * 100) / 100, Math.round(a.z * 100) / 100, Math.round(a.r * 100) / 100]);
    }
    const s = JSON.stringify({ t: "s", p });
    for (const w of socks) { try { w.send(s); } catch { /* bỏ qua */ } }
  }

  roi(ws) {
    const a = ws.deserializeAttachment();
    if (a && a.in) this.guiTatCa({ t: "leave", id: a.id }, ws);
  }
  async webSocketClose(ws, code) { this.roi(ws); try { ws.close(code); } catch { /* đã đóng */ } }
  async webSocketError(ws) { this.roi(ws); }
}
