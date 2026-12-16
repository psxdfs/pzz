/**
 * 文件名：piao-admin.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：后台公共脚本——登录/管理员鉴权守卫、侧边导航渲染、退出登录、
 *       通用实体管理页工厂（列表、搜索、分页、新增/编辑弹窗、删除）
 */

piaoInjectIcons();

// 后台独立登录态：与前台 token 分开存储，前台用户与管理员可同时登录互不影响
window.piaoAuthKey = 'adminToken';

/* ================= 鉴权守卫：未登录或非管理员一律拦截 ================= */

async function piaoAdminGuard() {
  if (!piaoStoreGet('adminToken')) { location.replace('login.html'); return null; }
  const piaoResp = await piaoFetch('/api/user/info');
  if (piaoResp.code !== 0 || piaoResp.data.role !== 'admin') {
    piaoStoreDel('adminToken');
    piaoStoreDel('adminUser');
    location.replace('login.html');
    return null;
  }
  return piaoResp.data;
}

/* ================= 侧边导航 ================= */

function piaoAdminLayout(piaoActive, piaoTitle) {
  document.body.classList.add('piao-admin-body');
  const piaoSide = document.createElement('aside');
  piaoSide.className = 'piao-a-side';
  piaoSide.innerHTML =
    '<div class="piao-a-brand"><img src="../images/piao-logo.svg" alt="logo">咪咕后台管理</div>' +
    '<nav class="piao-a-nav">' +
    piaoNavItem('index.html', 'ai', '仪表盘') +
    piaoNavItem('songs.html', 'music', '歌曲管理') +
    piaoNavItem('playlists.html', 'list', '歌单管理') +
    piaoNavItem('users.html', 'user', '用户管理') +
    piaoNavItem('comments.html', 'list', '评论管理') +
    '</nav>' +
    '<div class="piao-a-user"><span id="piaoAdminWho">…</span><br><a class="piao-a-logout" id="piaoAdminLogout">退出登录</a></div>';
  document.body.insertBefore(piaoSide, document.body.firstChild);

  const piaoMain = document.querySelector('.piao-a-main');
  piaoMain.innerHTML =
    '<div class="piao-a-topbar"><h1>' + piaoTitle + '</h1>' + (piaoMain.dataset.topbar || '') + '</div>' + piaoMain.innerHTML;

  function piaoNavItem(piaoHref, piaoIconName, piaoLabel) {
    return '<a href="' + piaoHref + '" class="' + (piaoHref === piaoActive ? 'piao-on' : '') + '">' +
      piaoIcon(piaoIconName) + '<span>' + piaoLabel + '</span></a>';
  }

  document.getElementById('piaoAdminLogout').addEventListener('click', async function () {
    await piaoFetch('/api/user/logout', { method: 'POST' });
    piaoStoreDel('adminToken');
    piaoStoreDel('adminUser');
    location.href = 'login.html';
  });
}

/* ================= 图片上传 ================= */

// 上传图片文件到 /api/admin/upload，返回 '../images/xxx.jpg' 相对路径
async function piaoUploadImage(piaoFile) {
  const piaoToken = piaoStoreGet(window.piaoAuthKey || 'token');
  try {
    const piaoResp = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': piaoFile.type,
        'Authorization': piaoToken ? 'Bearer ' + piaoToken : ''
      },
      body: piaoFile
    });
    return await piaoResp.json();
  } catch (piaoE) {
    return { code: 500, message: '上传失败，请重试', data: null };
  }
}

/* ================= 通用实体管理页工厂 ================= */

/**
 * piaoAdminTablePage 配置：
 *   listApi:    列表接口（自动拼 &page=&size=&kw=）
 *   columns:    [{ label, render(row) }]
 *   fields:     [{ name, label, type: 'text'|'number'|'textarea'|'select', optionsLoader }]（新增/编辑表单）
 *   addApi:     新增接口（POST）         updateApi(id): 修改接口（PUT）
 *   delApi(id): 删除接口（DELETE）       pageSize: 分页大小
 */
async function piaoAdminTablePage(piaoCfg) {
  let piaoPage = 1;
  let piaoKw = '';
  const piaoPageSize = piaoCfg.pageSize || 8;
  const piaoTbody = document.getElementById('piaoTbody');
  const piaoPagerInfo = document.getElementById('piaoPagerInfo');
  const piaoPrevBtn = document.getElementById('piaoPagerPrev');
  const piaoNextBtn = document.getElementById('piaoPagerNext');

  /* ---- 列表加载与渲染 ---- */
  async function piaoLoad() {
    const piaoResp = await piaoFetch(piaoCfg.listApi + '?page=' + piaoPage + '&size=' + piaoPageSize + '&kw=' + encodeURIComponent(piaoKw));
    if (piaoResp.code !== 0) { piaoToast(piaoResp.message); return; }
    const piaoData = piaoResp.data;

    piaoTbody.innerHTML = piaoData.list.length
      ? piaoData.list.map(function (piaoRow) {
          return '<tr>' + piaoCfg.columns.map(function (piaoCol) {
            return '<td>' + piaoCol.render(piaoRow) + '</td>';
          }).join('') +
          '<td><button class="piao-a-act" data-edit="' + piaoRow.id + '">编辑</button>' +
          '<button class="piao-a-act piao-danger" data-del="' + piaoRow.id + '">删除</button></td></tr>';
        }).join('')
      : '<tr><td colspan="99" style="text-align:center;color:#99a;padding:2rem 0">暂无数据</td></tr>';

    const piaoTotal = piaoData.total;
    piaoPagerInfo.textContent = '第 ' + piaoData.page + ' / ' + Math.max(1, Math.ceil(piaoTotal / piaoPageSize)) + ' 页，共 ' + piaoTotal + ' 条';
    piaoPrevBtn.disabled = piaoData.page <= 1;
    piaoNextBtn.disabled = piaoData.page * piaoPageSize >= piaoTotal;

    // 行缓存供编辑使用
    piaoRowCache = {};
    piaoData.list.forEach(function (piaoRow) { piaoRowCache[piaoRow.id] = piaoRow; });
  }
  let piaoRowCache = {};

  /* ---- 搜索（回车触发） ---- */
  const piaoSearchInput = document.getElementById('piaoSearchInput');
  piaoSearchInput.addEventListener('keydown', function (piaoE) {
    if (piaoE.key === 'Enter') { piaoPage = 1; piaoKw = piaoSearchInput.value.trim(); piaoLoad(); }
  });
  document.getElementById('piaoSearchBtn').addEventListener('click', function () {
    piaoPage = 1; piaoKw = piaoSearchInput.value.trim(); piaoLoad();
  });

  /* ---- 分页 ---- */
  piaoPrevBtn.addEventListener('click', function () { if (piaoPage > 1) { piaoPage--; piaoLoad(); } });
  piaoNextBtn.addEventListener('click', function () { piaoPage++; piaoLoad(); });

  /* ---- 新增/编辑弹窗 ---- */
  const piaoMask = document.createElement('div');
  piaoMask.className = 'piao-a-mask';
  document.body.appendChild(piaoMask);

  async function piaoOpenModal(piaoRow) {
    const piaoIsEdit = !!piaoRow;
    // select 选项支持异步加载
    const piaoSelectOptions = {};
    for (const piaoF of piaoCfg.fields) {
      if (piaoF.type === 'select' && piaoF.optionsLoader) {
        piaoSelectOptions[piaoF.name] = await piaoF.optionsLoader();
      }
    }
    piaoMask.innerHTML =
      '<div class="piao-a-modal"><h3>' + (piaoIsEdit ? '编辑' : '新增') + piaoCfg.entityName + '</h3><form id="piaoModalForm">' +
      piaoCfg.fields.map(function (piaoF) {
        const piaoVal = piaoRow ? (piaoRow[piaoF.name] === undefined ? '' : piaoRow[piaoF.name]) : (piaoF.default || '');
        let piaoCtrl;
        if (piaoF.type === 'image') {
          // 图片选择控件：缩略图预览 + 文件选择，保存时自动上传
          piaoCtrl =
            '<div class="piao-a-image-field">' +
            '<img class="piao-a-img-preview" src="' + (piaoVal || '') + '" alt="封面预览" ' +
            (piaoVal ? '' : 'style="display:none"') + '>' +
            '<span class="piao-a-img-empty"' + (piaoVal ? ' style="display:none"' : '') + '>未设置图片</span>' +
            '<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-image="' + piaoF.name + '">' +
            '<input type="hidden" name="' + piaoF.name + '" value="' + (piaoVal || '') + '">' +
            '</div>';
        } else if (piaoF.type === 'select') {
          piaoCtrl = '<select name="' + piaoF.name + '">' + piaoSelectOptions[piaoF.name].map(function (piaoOpt) {
            return '<option value="' + piaoOpt.value + '"' + (String(piaoVal) === String(piaoOpt.value) ? ' selected' : '') + '>' + piaoOpt.label + '</option>';
          }).join('') + '</select>';
        } else if (piaoF.type === 'textarea') {
          piaoCtrl = '<textarea name="' + piaoF.name + '" placeholder="' + piaoF.label + '">' + piaoVal + '</textarea>';
        } else {
          piaoCtrl = '<input type="' + (piaoF.type === 'number' ? 'number' : 'text') + '" name="' + piaoF.name +
            '" value="' + piaoVal + '" placeholder="' + piaoF.label + '">';
        }
        return '<div class="piao-a-form-item"><label>' + piaoF.label + '</label>' + piaoCtrl + '</div>';
      }).join('') +
      '<div class="piao-a-modal-foot"><button type="button" class="piao-a-btn piao-plain" id="piaoModalCancel">取消</button>' +
      '<button type="submit" class="piao-a-btn">保存</button></div></form></div>';
    piaoMask.classList.add('piao-show');

    // 图片选择：即时预览，并把选中文件名写进提示
    piaoMask.querySelectorAll('input[type=file][data-image]').forEach(function (piaoInput) {
      piaoInput.addEventListener('change', function () {
        const piaoField = piaoInput.closest('.piao-a-image-field');
        const piaoPreview = piaoField.querySelector('.piao-a-img-preview');
        const piaoEmpty = piaoField.querySelector('.piao-a-img-empty');
        if (piaoInput.files.length) {
          piaoPreview.src = URL.createObjectURL(piaoInput.files[0]);
          piaoPreview.style.display = 'block';
          piaoEmpty.style.display = 'none';
        }
      });
    });

    piaoMask.querySelector('#piaoModalCancel').addEventListener('click', function () { piaoMask.classList.remove('piao-show'); });
    piaoMask.querySelector('#piaoModalForm').addEventListener('submit', async function (piaoE) {
      piaoE.preventDefault();

      // 先上传所选图片，成功后把返回路径写入表单字段
      const piaoFileInputs = piaoMask.querySelectorAll('input[type=file][data-image]');
      for (const piaoInput of piaoFileInputs) {
        if (!piaoInput.files.length) continue;
        const piaoUp = await piaoUploadImage(piaoInput.files[0]);
        if (piaoUp.code !== 0) { piaoToast(piaoUp.message); return; }
        piaoMask.querySelector('[name="' + piaoInput.dataset.image + '"]').value = piaoUp.data.url;
      }

      const piaoPayload = {};
      piaoCfg.fields.forEach(function (piaoF) {
        if (piaoF.type === 'image') {
          piaoPayload[piaoF.name] = piaoMask.querySelector('[name="' + piaoF.name + '"]').value;
        } else if (piaoF.type === 'number') {
          piaoPayload[piaoF.name] = parseInt(piaoMask.querySelector('[name="' + piaoF.name + '"]').value) || 0;
        } else {
          piaoPayload[piaoF.name] = piaoMask.querySelector('[name="' + piaoF.name + '"]').value;
        }
      });
      let piaoResp;
      try {
        piaoResp = piaoIsEdit
          ? await piaoFetch(piaoCfg.updateApi(piaoRow.id), { method: 'PUT', body: piaoPayload })
          : await piaoFetch(piaoCfg.addApi, { method: 'POST', body: piaoPayload });
      } catch (piaoErr) {
        piaoToast('网络异常，保存失败');
        return;
      }
      if (piaoResp.code !== 0) { piaoToast(piaoResp.message); return; }
      piaoToast(piaoIsEdit ? '修改成功' : '新增成功');
      piaoMask.classList.remove('piao-show');
      piaoLoad();
    });
  }

  const piaoAddBtn = document.getElementById('piaoAddBtn');
  if (piaoAddBtn) piaoAddBtn.addEventListener('click', function () { piaoOpenModal(null); });

  /* ---- 行操作：编辑 / 删除 ---- */
  piaoTbody.addEventListener('click', async function (piaoE) {
    const piaoEditBtn = piaoE.target.closest('[data-edit]');
    const piaoDelBtn = piaoE.target.closest('[data-del]');
    if (piaoEditBtn) piaoOpenModal(piaoRowCache[piaoEditBtn.dataset.edit]);
    if (piaoDelBtn && confirm('确定删除该条记录吗？')) {
      const piaoResp = await piaoFetch(piaoCfg.delApi(piaoDelBtn.dataset.del), { method: 'DELETE' });
      piaoToast(piaoResp.message);
      piaoLoad();
    }
  });

  piaoLoad();
}
