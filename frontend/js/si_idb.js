/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash */
/* 脚本：IndexedDB 本地存储封装（最近浏览足迹用，容量远大于 localStorage） */

(function si_initIdb() {
  const SI_DB_NAME = 'si_guazi_db';
  const SI_DB_VERSION = 1;
  const SI_STORE_RECENT = 'si_recent';
  let si_dbPromise = null;

  function si_open() {
    if (si_dbPromise) return si_dbPromise;

    si_dbPromise = new Promise((si_resolve, si_reject) => {
      if (!('indexedDB' in window)) {
        console.warn('[IndexedDB] 当前浏览器不支持 IndexedDB');
        si_resolve(null);
        return;
      }

      const si_req = window.indexedDB.open(SI_DB_NAME, SI_DB_VERSION);

      si_req.onupgradeneeded = () => {
        const si_db = si_req.result;
        if (!si_db.objectStoreNames.contains(SI_STORE_RECENT)) {
          const si_store = si_db.createObjectStore(SI_STORE_RECENT, { keyPath: 'si_id' });
          si_store.createIndex('si_time', 'si_time', { unique: false });
        }
      };

      si_req.onsuccess = () => {
        console.log('[IndexedDB] 数据库已就绪：', SI_DB_NAME);
        si_resolve(si_req.result);
      };
      si_req.onerror = () => {
        console.error('[IndexedDB] 打开失败：', si_req.error && si_req.error.message);
        si_reject(si_req.error);
      };
    });

    return si_dbPromise;
  }

  // 写入一条记录（同 si_id 覆盖）
  async function si_put(si_store, si_obj) {
    try {
      const si_db = await si_open();
      if (!si_db) return false;
      return await new Promise((si_resolve, si_reject) => {
        const si_tx = si_db.transaction(si_store, 'readwrite');
        si_tx.objectStore(si_store).put(si_obj);
        si_tx.oncomplete = () => si_resolve(true);
        si_tx.onerror = () => si_reject(si_tx.error);
      });
    } catch (si_err) {
      console.error('[IndexedDB] 写入失败：', si_err.message);
      return false;
    }
  }

  // 读取全部记录，按 si_time 倒序，可限制条数
  async function si_all(si_store, si_limit) {
    try {
      const si_db = await si_open();
      if (!si_db) return [];
      return await new Promise((si_resolve, si_reject) => {
        const si_tx = si_db.transaction(si_store, 'readonly');
        const si_req = si_tx.objectStore(si_store).getAll();
        si_req.onsuccess = () => {
          const si_rows = (si_req.result || []).sort((si_a, si_b) => Number(si_b.si_time || 0) - Number(si_a.si_time || 0));
          si_resolve(typeof si_limit === 'number' ? si_rows.slice(0, si_limit) : si_rows);
        };
        si_req.onerror = () => si_reject(si_req.error);
      });
    } catch (si_err) {
      console.error('[IndexedDB] 读取失败：', si_err.message);
      return [];
    }
  }

  // 只保留最近 N 条，避免数据无限增长
  async function si_trim(si_store, si_keep) {
    try {
      const si_rows = await si_all(si_store);
      if (si_rows.length <= si_keep) return;
      const si_db = await si_open();
      const si_tx = si_db.transaction(si_store, 'readwrite');
      const si_os = si_tx.objectStore(si_store);
      si_rows.slice(si_keep).forEach((si_row) => si_os.delete(si_row.si_id));
    } catch (si_err) {
      console.error('[IndexedDB] 清理失败：', si_err.message);
    }
  }

  window.si_idb = { si_put, si_all, si_trim, si_open };
})();
