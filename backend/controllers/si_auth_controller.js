/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 认证接口：注册、登录、获取个人信息、修改个人信息

const si_admin = require('../models/si_admin_db');
const { si_hashPassword, si_verifyPassword } = require('../utils/si_security');
const { si_signToken } = require('../utils/si_token');

// 对外返回的用户字段（不含密码哈希）
function si_publicUser(si_row) {
  if (!si_row) return null;
  return {
    si_id: si_row.si_id,
    si_username: si_row.si_username,
    si_nickname: si_row.si_nickname,
    si_phone: si_row.si_phone,
    si_email: si_row.si_email,
    si_role: si_row.si_role,
    si_created_at: si_row.si_created_at,
  };
}

// 注册
async function si_register(si_req, si_res) {
  try {
    const si_username = String(si_req.body.si_username || '').trim();
    const si_password = String(si_req.body.si_password || '');
    const si_nickname = String(si_req.body.si_nickname || '').trim();
    const si_phone = String(si_req.body.si_phone || '').trim();
    const si_email = String(si_req.body.si_email || '').trim();

    if (!/^[a-zA-Z0-9_]{4,16}$/.test(si_username)) {
      return si_res.json({ code: 1, msg: '用户名需为 4-16 位字母、数字或下划线', data: null });
    }
    if (si_password.length < 6 || si_password.length > 20) {
      return si_res.json({ code: 1, msg: '密码长度需为 6-20 位', data: null });
    }
    if (si_phone && !/^1\d{10}$/.test(si_phone)) {
      return si_res.json({ code: 1, msg: '手机号格式不正确', data: null });
    }
    if (si_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(si_email)) {
      return si_res.json({ code: 1, msg: '邮箱格式不正确', data: null });
    }

    const si_exist = await si_admin.from('si_user').select('si_id').eq('si_username', si_username).maybeSingle();
    if (si_exist.error) throw si_exist.error;
    if (si_exist.data) {
      return si_res.json({ code: 1, msg: '该用户名已被注册', data: null });
    }

    const si_insert = await si_admin
      .from('si_user')
      .insert([{
        si_username,
        si_password_hash: si_hashPassword(si_password),
        si_nickname: si_nickname || si_username,
        si_phone,
        si_email,
        si_role: 'user',
      }])
      .select()
      .single();
    if (si_insert.error) throw si_insert.error;

    const si_user = si_publicUser(si_insert.data);
    const si_token = si_signToken({ si_id: si_user.si_id, si_username, si_role: si_user.si_role });
    return si_res.json({ code: 0, msg: '注册成功', data: { si_token, si_user } });
  } catch (si_err) {
    console.error('[注册失败]', si_err.message);
    return si_res.json({ code: 1, msg: '注册失败：' + si_err.message, data: null });
  }
}

// 登录
async function si_login(si_req, si_res) {
  try {
    const si_username = String(si_req.body.si_username || '').trim();
    const si_password = String(si_req.body.si_password || '');

    if (!si_username || !si_password) {
      return si_res.json({ code: 1, msg: '请输入用户名和密码', data: null });
    }

    const si_find = await si_admin.from('si_user').select('*').eq('si_username', si_username).maybeSingle();
    if (si_find.error) throw si_find.error;
    if (!si_find.data || !si_verifyPassword(si_password, si_find.data.si_password_hash)) {
      return si_res.json({ code: 1, msg: '用户名或密码错误', data: null });
    }

    const si_user = si_publicUser(si_find.data);
    const si_token = si_signToken({ si_id: si_user.si_id, si_username: si_user.si_username, si_role: si_user.si_role });
    return si_res.json({ code: 0, msg: '登录成功', data: { si_token, si_user } });
  } catch (si_err) {
    console.error('[登录失败]', si_err.message);
    return si_res.json({ code: 1, msg: '登录失败：' + si_err.message, data: null });
  }
}

// 当前登录用户信息
async function si_me(si_req, si_res) {
  try {
    const si_find = await si_admin.from('si_user').select('*').eq('si_id', si_req.si_user.si_id).maybeSingle();
    if (si_find.error) throw si_find.error;
    if (!si_find.data) return si_res.status(401).json({ code: 401, msg: '用户不存在', data: null });
    return si_res.json({ code: 0, msg: '获取成功', data: si_publicUser(si_find.data) });
  } catch (si_err) {
    console.error('[获取用户失败]', si_err.message);
    return si_res.json({ code: 1, msg: '获取用户失败：' + si_err.message, data: null });
  }
}

// 修改个人资料 / 密码
async function si_updateProfile(si_req, si_res) {
  try {
    const si_patch = {};
    if (si_req.body.si_nickname !== undefined) si_patch.si_nickname = String(si_req.body.si_nickname).trim();
    if (si_req.body.si_phone !== undefined) {
      const si_phone = String(si_req.body.si_phone).trim();
      if (si_phone && !/^1\d{10}$/.test(si_phone)) {
        return si_res.json({ code: 1, msg: '手机号格式不正确', data: null });
      }
      si_patch.si_phone = si_phone;
    }
    if (si_req.body.si_email !== undefined) {
      const si_email = String(si_req.body.si_email).trim();
      if (si_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(si_email)) {
        return si_res.json({ code: 1, msg: '邮箱格式不正确', data: null });
      }
      si_patch.si_email = si_email;
    }

    if (si_req.body.si_new_password) {
      const si_new = String(si_req.body.si_new_password);
      if (si_new.length < 6 || si_new.length > 20) {
        return si_res.json({ code: 1, msg: '新密码长度需为 6-20 位', data: null });
      }
      const si_old = String(si_req.body.si_old_password || '');
      const si_find = await si_admin.from('si_user').select('si_password_hash').eq('si_id', si_req.si_user.si_id).single();
      if (si_find.error) throw si_find.error;
      if (!si_verifyPassword(si_old, si_find.data.si_password_hash)) {
        return si_res.json({ code: 1, msg: '原密码不正确', data: null });
      }
      si_patch.si_password_hash = si_hashPassword(si_new);
    }

    if (Object.keys(si_patch).length === 0) {
      return si_res.json({ code: 1, msg: '没有需要修改的内容', data: null });
    }

    const si_update = await si_admin.from('si_user').update(si_patch).eq('si_id', si_req.si_user.si_id).select().single();
    if (si_update.error) throw si_update.error;
    return si_res.json({ code: 0, msg: '资料已更新', data: si_publicUser(si_update.data) });
  } catch (si_err) {
    console.error('[更新资料失败]', si_err.message);
    return si_res.json({ code: 1, msg: '更新失败：' + si_err.message, data: null });
  }
}

module.exports = { si_register, si_login, si_me, si_updateProfile };
