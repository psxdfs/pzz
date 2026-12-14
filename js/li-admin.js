/**
 * 文件名：li-admin.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：后台公共脚本——登录/管理员鉴权守卫、侧边导航渲染、退出登录、
 *       通用实体管理页工厂（列表、搜索、分页、新增/编辑弹窗、删除）
 */

liInjectIcons();

// 后台独立登录态：与前台 token 分开存储，前台用户与管理员可同时登录互不影响
window.liAuthKey = 'adminToken';

/* ================= 鉴权守卫：未登录或非管理员一律拦截 ================= */

async function liAdminGuard() {
  if (!liStoreGet('adminToken')) { location.replace('login.html'); return null; }
  const liResp = await liFetch('/api/user/info');
  if (liResp.code !== 0 || liResp.data.role !== 'admin') {
    liStoreDel('adminToken');
    liStoreDel('adminUser');
    location.replace('login.html');
    return null;
  }
  return liResp.data;
}

/* ================= 侧边导航 ================= */

function liAdminLayout(liActive, liTitle) {
  document.body.classList.add('li-admin-body');
  const liSide = document.createElement('aside');
  liSide.className = 'li-a-side';
  liSide.innerHTML =
    '<div class="li-a-brand"><img src="../images/li-logo.svg" alt="logo">咪咕后台管理</div>' +
    '<nav class="li-a-nav">' +
    liNavItem('index.html', 'ai', '仪表盘') +
    liNavItem('songs.html', 'music', '歌曲管理') +
    liNavItem('playlists.html', 'list', '歌单管理') +
    liNavItem('users.html', 'user', '用户管理') +
    liNavItem('comments.html', 'list', '评论管理') +
    '</nav>' +
    '<div class="li-a-user"><span id="liAdminWho">…</span><br><a class="li-a-logout" id="liAdminLogout">退出登录</a></div>';
  document.body.insertBefore(liSide, document.body.firstChild);

  const liMain = document.querySelector('.li-a-main');
  liMain.innerHTML =
    '<div class="li-a-topbar"><h1>' + liTitle + '</h1>' + (liMain.dataset.topbar || '') + '</div>' + liMain.innerHTML;

  function liNavItem(liHref, liIconName, liLabel) {
    return '<a href="' + liHref + '" class="' + (liHref === liActive ? 'li-on' : '') + '">' +
      liIcon(liIconName) + '<span>' + liLabel + '</span></a>';
  }

  document.getElementById('liAdminLogout').addEventListener('click', async function () {
    await liFetch('/api/user/logout', { method: 'POST' });
    liStoreDel('adminToken');
    liStoreDel('adminUser');
    location.href = 'login.html';
  });
}

/* ================= 图片上传 ================= */

// 上传图片文件到 /api/admin/upload，返回 '../images/xxx.jpg' 相对路径
async function liUploadImage(liFile) {
  const liToken = liStoreGet(window.liAuthKey || 'token');
  try {
    const liResp = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': liFile.type,
        'Authorization': liToken ? 'Bearer ' + liToken : ''
      },
      body: liFile
    });
    return await liResp.json();
  } catch (liE) {
    return { code: 500, message: '上传失败，请重试', data: null };
  }
}

/* ================= 通用实体管理页工厂 ================= */

/**
 * liAdminTablePage 配置：
 *   listApi:    列表接口（自动拼 &page=&size=&kw=）
 *   columns:    [{ label, render(row) }]
 *   fields:     [{ name, label, type: 'text'|'number'|'textarea'|'select', optionsLoader }]（新增/编辑表单）
 *   addApi:     新增接口（POST）         updateApi(id): 修改接口（PUT）
 *   delApi(id): 删除接口（DELETE）       pageSize: 分页大小
 */
async function liAdminTablePage(liCfg) {
  let liPage = 1;
  let liKw = '';
  const liPageSize = liCfg.pageSize || 8;
  const liTbody = document.getElementById('liTbody');
  const liPagerInfo = document.getElementById('liPagerInfo');
  const liPrevBtn = document.getElementById('liPagerPrev');
  const liNextBtn = document.getElementById('liPagerNext');

  /* ---- 列表加载与渲染 ---- */
  async function liLoad() {
    const liResp = await liFetch(liCfg.listApi + '?page=' + liPage + '&size=' + liPageSize + '&kw=' + encodeURIComponent(liKw));
    if (liResp.code !== 0) { liToast(liResp.message); return; }
    const liData = liResp.data;

    liTbody.innerHTML = liData.list.length
      ? liData.list.map(function (liRow) {
          return '<tr>' + liCfg.columns.map(function (liCol) {
            return '<td>' + liCol.render(liRow) + '</td>';
          }).join('') +
          '<td><button class="li-a-act" data-edit="' + liRow.id + '">编辑</button>' +
          '<button class="li-a-act li-danger" data-del="' + liRow.id + '">删除</button></td></tr>';
        }).join('')
      : '<tr><td colspan="99" style="text-align:center;color:#99a;padding:2rem 0">暂无数据</td></tr>';

    const liTotal = liData.total;
    liPagerInfo.textContent = '第 ' + liData.page + ' / ' + Math.max(1, Math.ceil(liTotal / liPageSize)) + ' 页，共 ' + liTotal + ' 条';
    liPrevBtn.disabled = liData.page <= 1;
    liNextBtn.disabled = liData.page * liPageSize >= liTotal;

    // 行缓存供编辑使用
    liRowCache = {};
    liData.list.forEach(function (liRow) { liRowCache[liRow.id] = liRow; });
  }
  let liRowCache = {};

  /* ---- 搜索（回车触发） ---- */
  const liSearchInput = document.getElementById('liSearchInput');
  liSearchInput.addEventListener('keydown', function (liE) {
    if (liE.key === 'Enter') { liPage = 1; liKw = liSearchInput.value.trim(); liLoad(); }
  });
  document.getElementById('liSearchBtn').addEventListener('click', function () {
    liPage = 1; liKw = liSearchInput.value.trim(); liLoad();
  });

  /* ---- 分页 ---- */
  liPrevBtn.addEventListener('click', function () { if (liPage > 1) { liPage--; liLoad(); } });
  liNextBtn.addEventListener('click', function () { liPage++; liLoad(); });

  /* ---- 新增/编辑弹窗 ---- */
  const liMask = document.createElement('div');
  liMask.className = 'li-a-mask';
  document.body.appendChild(liMask);

  async function liOpenModal(liRow) {
    const liIsEdit = !!liRow;
    // select 选项支持异步加载
    const liSelectOptions = {};
    for (const liF of liCfg.fields) {
      if (liF.type === 'select' && liF.optionsLoader) {
        liSelectOptions[liF.name] = await liF.optionsLoader();
      }
    }
    liMask.innerHTML =
      '<div class="li-a-modal"><h3>' + (liIsEdit ? '编辑' : '新增') + liCfg.entityName + '</h3><form id="liModalForm">' +
      liCfg.fields.map(function (liF) {
        const liVal = liRow ? (liRow[liF.name] === undefined ? '' : liRow[liF.name]) : (liF.default || '');
        let liCtrl;
        if (liF.type === 'image') {
          // 图片选择控件：缩略图预览 + 文件选择，保存时自动上传
          liCtrl =
            '<div class="li-a-image-field">' +
            '<img class="li-a-img-preview" src="' + (liVal || '') + '" alt="封面预览" ' +
            (liVal ? '' : 'style="display:none"') + '>' +
            '<span class="li-a-img-empty"' + (liVal ? ' style="display:none"' : '') + '>未设置图片</span>' +
            '<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-image="' + liF.name + '">' +
            '<input type="hidden" name="' + liF.name + '" value="' + (liVal || '') + '">' +
            '</div>';
        } else if (liF.type === 'select') {
          liCtrl = '<select name="' + liF.name + '">' + liSelectOptions[liF.name].map(function (liOpt) {
            return '<option value="' + liOpt.value + '"' + (String(liVal) === String(liOpt.value) ? ' selected' : '') + '>' + liOpt.label + '</option>';
          }).join('') + '</select>';
        } else if (liF.type === 'textarea') {
          liCtrl = '<textarea name="' + liF.name + '" placeholder="' + liF.label + '">' + liVal + '</textarea>';
        } else {
          liCtrl = '<input type="' + (liF.type === 'number' ? 'number' : 'text') + '" name="' + liF.name +
            '" value="' + liVal + '" placeholder="' + liF.label + '">';
        }
        return '<div class="li-a-form-item"><label>' + liF.label + '</label>' + liCtrl + '</div>';
      }).join('') +
      '<div class="li-a-modal-foot"><button type="button" class="li-a-btn li-plain" id="liModalCancel">取消</button>' +
      '<button type="submit" class="li-a-btn">保存</button></div></form></div>';
    liMask.classList.add('li-show');

    // 图片选择：即时预览，并把选中文件名写进提示
    liMask.querySelectorAll('input[type=file][data-image]').forEach(function (liInput) {
      liInput.addEventListener('change', function () {
        const liField = liInput.closest('.li-a-image-field');
        const liPreview = liField.querySelector('.li-a-img-preview');
        const liEmpty = liField.querySelector('.li-a-img-empty');
        if (liInput.files.length) {
          liPreview.src = URL.createObjectURL(liInput.files[0]);
          liPreview.style.display = 'block';
          liEmpty.style.display = 'none';
        }
      });
    });

    liMask.querySelector('#liModalCancel').addEventListener('click', function () { liMask.classList.remove('li-show'); });
    liMask.querySelector('#liModalForm').addEventListener('submit', async function (liE) {
      liE.preventDefault();

      // 先上传所选图片，成功后把返回路径写入表单字段
      const liFileInputs = liMask.querySelectorAll('input[type=file][data-image]');
      for (const liInput of liFileInputs) {
        if (!liInput.files.length) continue;
        const liUp = await liUploadImage(liInput.files[0]);
        if (liUp.code !== 0) { liToast(liUp.message); return; }
        liMask.querySelector('[name="' + liInput.dataset.image + '"]').value = liUp.data.url;
      }

      const liPayload = {};
      liCfg.fields.forEach(function (liF) {
        if (liF.type === 'image') {
          liPayload[liF.name] = liMask.querySelector('[name="' + liF.name + '"]').value;
        } else if (liF.type === 'number') {
          liPayload[liF.name] = parseInt(liMask.querySelector('[name="' + liF.name + '"]').value) || 0;
        } else {
          liPayload[liF.name] = liMask.querySelector('[name="' + liF.name + '"]').value;
        }
      });
      let liResp;
      try {
        liResp = liIsEdit
          ? await liFetch(liCfg.updateApi(liRow.id), { method: 'PUT', body: liPayload })
          : await liFetch(liCfg.addApi, { method: 'POST', body: liPayload });
      } catch (liErr) {
        liToast('网络异常，保存失败');
        return;
      }
      if (liResp.code !== 0) { liToast(liResp.message); return; }
      liToast(liIsEdit ? '修改成功' : '新增成功');
      liMask.classList.remove('li-show');
      liLoad();
    });
  }

  document.getElementById('liAddBtn').addEventListener('click', function () { liOpenModal(null); });

  /* ---- 行操作：编辑 / 删除 ---- */
  liTbody.addEventListener('click', async function (liE) {
    const liEditBtn = liE.target.closest('[data-edit]');
    const liDelBtn = liE.target.closest('[data-del]');
    if (liEditBtn) liOpenModal(liRowCache[liEditBtn.dataset.edit]);
    if (liDelBtn && confirm('确定删除该条记录吗？')) {
      const liResp = await liFetch(liCfg.delApi(liDelBtn.dataset.del), { method: 'DELETE' });
      liToast(liResp.message);
      liLoad();
    }
  });

  liLoad();
}
