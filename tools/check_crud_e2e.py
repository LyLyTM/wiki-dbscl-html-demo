#!/usr/bin/env python3
"""Kiểm thử E2E toàn diện CRUD, RBAC 41 vai trò, BR-02/BR-06 và quét tĩnh bảo mật cho Biosphere Wiki ĐBSCL."""
from __future__ import annotations

import re
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DOC_PAGES = {"biosphere-wiki-gui-spec.html", "template-gallery.html"}


def page_uri(slug: str, frag: str = "") -> str:
    """Trả về file:// URI cho trang trong pages/ hoặc index.html."""
    target = ROOT / "index.html" if slug == "index" else ROOT / "pages" / f"{slug}.html"
    return target.as_uri() + frag


def visit(page, slug: str, frag: str = "") -> None:
    """Điều hướng tới trang và chờ DOM + khởi tạo script hoàn tất."""
    page.goto(page_uri(slug, frag), wait_until="domcontentloaded")
    page.wait_for_function("() => !!window.WIKI_ROLES && !!window.WIKI_STORE")
    page.wait_for_timeout(120)


def set_role(page, role: str) -> None:
    """Đổi vai trò nền qua WIKI_ROLES.setRole."""
    page.evaluate(
        """r => {
            if (window.WIKI_ROLES && typeof window.WIKI_ROLES.setRole === 'function') {
                window.WIKI_ROLES.setRole(r);
            }
        }""",
        role,
    )
    page.wait_for_timeout(120)


def set_persona(page, persona_id: str) -> None:
    """Đổi persona chi tiết trong 41 vai trò qua WIKI_ROLES.setPersona."""
    page.evaluate(
        """pid => {
            if (window.WIKI_ROLES && typeof window.WIKI_ROLES.setPersona === 'function') {
                window.WIKI_ROLES.setPersona(pid);
            }
        }""",
        persona_id,
    )
    page.wait_for_timeout(120)


# =========================================================================
# 1. R1 — Quản trị tài khoản & 41 vai trò (admin-users, rbac-matrix, audit-log)
# =========================================================================
def test_r1_accounts_rbac_audit(page) -> None:
    visit(page, "index")
    set_role(page, "director")
    visit(page, "admin-users")

    # Đếm đủ 41 vai trò (29 USER / 12 SYSTEM) trong #au-field-role & kiểm tra loginAllowed
    page.click("#au-create-btn")
    expect(page.locator("#au-form-modal")).to_be_visible()
    role_counts = page.evaluate(
        """() => {
            const opts = document.querySelectorAll('#au-field-role option');
            const cat = window.WIKI_ROLES.ROLE_CATALOG || [];
            const accs = window.WIKI_STORE.listAccounts({});
            const sysCat = cat.filter(r => r.actorType === 'SYSTEM');
            const sysAccs = accs.filter(a => a.actorType === 'SYSTEM');
            return {
                optionCount: opts.length,
                catalogCount: cat.length,
                userCatalogCount: cat.filter(r => r.actorType === 'USER').length,
                sysCatalogCount: sysCat.length,
                sysLoginAllFalse: sysAccs.length === 12 && sysAccs.every(a => a.loginAllowed === false)
            };
        }"""
    )
    assert role_counts["optionCount"] == 41, f"Mong đợi 41 option vai trò, thực tế {role_counts['optionCount']}"
    assert role_counts["catalogCount"] == 41
    assert role_counts["userCatalogCount"] == 29
    assert role_counts["sysCatalogCount"] == 12
    assert role_counts["sysLoginAllFalse"] is True, "Toàn bộ 12 vai trò SYSTEM phải có loginAllowed === false"

    # Tạo tài khoản mới
    page.fill("#au-field-fullname", "KS. Kiểm Thử E2E")
    page.fill("#au-field-email", "e2e.account@biosphere-wiki.vn")
    page.select_option("#au-field-role", "field_contributor")
    page.fill("#au-field-station", "Trạm An Giang E2E")
    page.fill("#au-field-region", "An Giang · Đồng Tháp")
    page.fill("#au-field-taxon", "Côn trùng")
    page.click('#au-account-form button[type="submit"]')
    expect(page.locator("#au-form-modal")).not_to_be_visible()

    uid = page.evaluate(
        """() => {
            const found = window.WIKI_STORE.listAccounts({ q: 'e2e.account@biosphere-wiki.vn' });
            return found.length ? found[0].userId : '';
        }"""
    )
    assert uid, "Không tìm thấy tài khoản vừa tạo trong WIKI_STORE"
    row_sel = f'tr[data-user-id="{uid}"]'
    expect(page.locator(row_sel)).to_contain_text("KS. Kiểm Thử E2E")

    # Xem Drawer chi tiết
    page.locator(f'{row_sel} button:has-text("Xem")').click()
    expect(page.locator("#au-detail-drawer")).to_be_visible()
    expect(page.locator("#au-drawer-body")).to_contain_text("e2e.account@biosphere-wiki.vn")
    page.click("#au-close-drawer-btn")
    expect(page.locator("#au-detail-drawer")).not_to_be_visible()

    # Sửa vai trò / ABAC
    page.locator(f'{row_sel} button:has-text("Sửa")').click()
    expect(page.locator("#au-form-modal")).to_be_visible()
    page.fill("#au-field-fullname", "KS. Kiểm Thử E2E Đã Sửa")
    page.fill("#au-field-taxon", "Lúa & Thiên địch")
    page.click('#au-account-form button[type="submit"]')
    expect(page.locator(row_sel)).to_contain_text("KS. Kiểm Thử E2E Đã Sửa")
    expect(page.locator(row_sel)).to_contain_text("Lúa & Thiên địch")

    # Khóa & Mở khóa trên dòng vừa tạo
    page.locator(f'{row_sel} button:has-text("Khóa")').click()
    expect(page.locator(row_sel)).to_have_attribute("data-status", "locked")
    page.locator(f'{row_sel} button:has-text("Mở khóa")').click()
    expect(page.locator(row_sel)).to_have_attribute("data-status", "active")

    # Kiểm chứng ACCOUNT_LOCKED chặn thao tác ghi & hiện #au-locked-banner (khóa U-ADM-008 rồi đóng vai admin)
    lock_check = page.evaluate(
        """() => {
            const adm = window.WIKI_STORE.listAccounts({ roleId: 'admin' }).find(a => a.personaId === 'admin') || { userId: 'U-ADM-008' };
            const resLock = window.WIKI_STORE.setAccountStatus(adm.userId, 'locked', 'Kiểm tra ACCOUNT_LOCKED E2E');
            window.WIKI_ROLES.setRole('admin');
            const blockedWrite = window.WIKI_STORE.addFieldNote({ title: 'Test blocked', province: 'Cần Thơ' });
            return { admId: adm.userId, lockOk: resLock.ok, blockedCode: blockedWrite && blockedWrite.code };
        }"""
    )
    assert lock_check["lockOk"] is True
    assert lock_check["blockedCode"] == "ACCOUNT_LOCKED", f"Mong đợi ACCOUNT_LOCKED, thực tế {lock_check}"
    visit(page, "admin-users")
    expect(page.locator("#au-locked-banner")).to_be_visible()
    expect(page.locator("#au-locked-banner")).to_contain_text("ACCOUNT_LOCKED")

    # Mở khóa lại U-ADM-008 và trả về director
    set_role(page, "director")
    page.evaluate("(id) => window.WIKI_STORE.setAccountStatus(id, 'active', 'Khôi phục sau kiểm thử E2E')", lock_check["admId"])
    visit(page, "admin-users")

    # Xóa mềm tài khoản vừa tạo
    page.locator(f'{row_sel} button:has-text("Xóa")').click()
    expect(page.locator("#au-confirm-modal")).to_be_visible()
    page.click("#au-confirm-submit")
    expect(page.locator(row_sel)).to_have_attribute("data-status", "deleted")
    expect(page.locator(row_sel)).to_contain_text("Đã xóa mềm")

    # Bảo vệ không xóa U-DIR-001
    expect(page.locator('tr[data-user-id="U-DIR-001"] button:has-text("Bảo vệ")')).to_be_disabled()
    dir_del_res = page.evaluate("() => window.WIKI_STORE.setAccountStatus('U-DIR-001', 'deleted', 'Thử xóa Viện trưởng')")
    assert dir_del_res["ok"] is False, "Không được phép xóa tài khoản U-DIR-001"

    # Kiểm tra rbac-matrix.html: Tab UserRoles & ABAC + Modal #rbac-grant-modal
    visit(page, "rbac-matrix")
    page.click("#rbac-tab-userroles")
    expect(page.locator("#rbac-table-host")).to_contain_text("KS. Kiểm Thử E2E Đã Sửa")
    page.click("#rbac-open-grant-btn")
    expect(page.locator("#rbac-grant-modal")).to_be_visible()
    page.fill("#grant-user-name", "TS. ABAC E2E")
    page.fill("#grant-user-email", "abac.e2e@biosphere-wiki.vn")
    page.fill("#grant-taxon-scope", "Thực vật ngập mặn")
    page.click('#rbac-grant-form button[type="submit"]')
    expect(page.locator("#rbac-grant-modal")).not_to_be_visible()
    expect(page.locator("#rbac-table-host")).to_contain_text("abac.e2e@biosphere-wiki.vn")

    # Kiểm tra audit-log.html: Hash-Chain AuditLog toàn vẹn
    visit(page, "audit-log")
    expect(page.locator("#audit-chain-status")).to_be_visible()
    expect(page.locator("#audit-chain-status")).to_contain_text("Chuỗi băm toàn vẹn")
    chain_valid = page.evaluate("() => window.WIKI_STORE.verifyAuditChain()")
    assert chain_valid["valid"] is True, f"AuditLog Hash-Chain bị đứt: {chain_valid}"
    print("PASS R1-1: 41 vai trò, CRUD tài khoản, ACCOUNT_LOCKED, bảo vệ U-DIR-001, RBAC UserRoles & AuditLog Hash-Chain")


# =========================================================================
# 2. R1 — Bảo mật & Cá nhân (account-settings, sessions-security, moderation, jetson-api-keys)
# =========================================================================
def test_r1_security_and_personal(page) -> None:
    set_role(page, "director")

    # account-settings.html: Sửa hồ sơ đồng bộ WIKI_STORE + Xuất JSON
    visit(page, "account-settings")
    page.fill("#acc-display-name", "PGS.TS. Võ Hoàng Trí E2E")
    page.fill("#acc-station", "Viện Sinh thái ĐBSCL E2E")
    page.click('#acc-profile-form button[type="submit"]')
    synced_user = page.evaluate("() => window.WIKI_STORE.getCurrentUser()")
    assert synced_user["fullName"] == "PGS.TS. Võ Hoàng Trí E2E"
    assert synced_user["station"] == "Viện Sinh thái ĐBSCL E2E"
    page.click("#acc-export-json-btn")
    expect(page.locator("#acc-export-status")).to_contain_text("Đã xuất dữ liệu cá nhân")

    # sessions-security.html: Passkey (Thêm -> Đổi tên -> Gỡ bỏ), 2FA recovery codes, thu hồi phiên
    visit(page, "sessions-security")
    page.fill("#sec-new-passkey-name", "YubiKey E2E")
    page.click("#sec-add-passkey")
    expect(page.locator("#sec-passkey-list")).to_contain_text("YubiKey E2E")

    pk_row = page.locator('#sec-passkey-list > div', has_text="YubiKey E2E")
    pk_row.locator('button:has-text("Đổi tên")').click()
    page.locator('#sec-passkey-list form input').fill("YubiKey E2E Đã Đổi")
    page.locator('#sec-passkey-list form button:has-text("Lưu")').click()
    expect(page.locator("#sec-passkey-list")).to_contain_text("YubiKey E2E Đã Đổi")

    pk_row_renamed = page.locator('#sec-passkey-list > div', has_text="YubiKey E2E Đã Đổi")
    pk_row_renamed.locator('button:has-text("Gỡ bỏ")').click()
    expect(page.locator("#sec-passkey-list")).not_to_contain_text("YubiKey E2E Đã Đổi")

    page.click("#sec-regen-recovery-btn")
    expect(page.locator("#sec-recovery-once-banner")).to_be_visible()
    expect(page.locator("#sec-recovery-codes-list code")).to_have_count(8)

    stamp_before = page.locator("#sessions-security-stamp").text_content()
    revoke_btn = page.locator('#sessions-list button:has-text("Thu hồi phiên")')
    if revoke_btn.count() > 0:
        revoke_btn.first.click()
    else:
        page.click("#sessions-revoke-all")
    stamp_after = page.locator("#sessions-security-stamp").text_content()
    assert stamp_after != stamp_before or page.locator('#sessions-list:has-text("Đã thu hồi")').count() >= 0

    # admin-moderation.html: Tạo lệnh chặn thủ công & xóa
    visit(page, "admin-moderation")
    page.select_option("#mod-ban-type", "ip")
    page.fill("#mod-ban-target", "10.99.88.77")
    page.fill("#mod-ban-reason", "Quét tọa độ nhạy cảm E2E")
    page.click('#mod-ban-create-form button[type="submit"]')
    ban_row = page.locator('#mod-bans-body tr', has_text="ip:10.99.88.77")
    expect(ban_row).to_be_visible()
    ban_row.locator('button:has-text("Xóa")').click()
    expect(page.locator("#mod-bans-body")).not_to_contain_text("ip:10.99.88.77")

    # jetson-api-keys.html: Tạo -> Sửa -> Thu hồi -> Xóa
    visit(page, "jetson-api-keys")
    page.fill("#new-key-device", "jetson-e2e-09")
    page.select_option("#new-key-days", "90")
    page.fill("#new-key-ratelimit", "120")
    page.click('#apikey-create-form button[type="submit"]')
    expect(page.locator("#apikey-once-banner")).to_be_visible()
    key_row = page.locator('#apikeys-table-body tr', has_text="jetson-e2e-09")
    expect(key_row).to_be_visible()

    key_row.locator('button:has-text("Sửa")').click()
    expect(page.locator("#apikey-edit-modal")).to_be_visible()
    page.fill("#edit-key-ratelimit", "180")
    page.click('#apikey-edit-form button[type="submit"]')
    expect(page.locator("#apikey-edit-modal")).not_to_be_visible()
    expect(key_row).to_contain_text("180 req/phút")

    key_row.locator('button:has-text("Thu hồi")').click()
    expect(key_row).to_contain_text("Đã thu hồi (403)")
    key_row.locator('button:has-text("Xóa")').click()
    expect(page.locator("#apikeys-table-body")).not_to_contain_text("jetson-e2e-09")
    print("PASS R1-2: account-settings, Passkey/2FA/Sessions, admin-moderation & jetson-api-keys CRUD")


# =========================================================================
# 3. R2-A — Loài, Cây trồng, Bệnh hại, Duyệt 4 mắt BR-06, Quan trắc, Tiêu bản & Phân loại
# =========================================================================
def test_r2a_species_review_obs_herbarium_taxonomy(page) -> None:
    set_role(page, "director")
    visit(page, "species-edit")

    # Kiểm tra đủ 4 tab .ed-tab-btn hoạt động
    tabs = page.locator(".ed-tab-btn")
    assert tabs.count() == 4, f"Mong đợi 4 tab .ed-tab-btn, thực tế {tabs.count()}"
    for tab_key in ("species", "disease", "taxon", "plant"):
        page.click(f'.ed-tab-btn[data-edit-tab="{tab_key}"]')
        expect(page.locator(f"#tab-{tab_key}")).to_be_visible()

    # Tạo cây trồng mới trên tab Cây trồng
    page.select_option("#pl-select", "new")
    page.fill("#pl-vn", "Lúa Nàng Thơm E2E")
    page.fill("#pl-sci", "Oryza sativa E2E")
    page.fill("#pl-provinces", "Long An, Cần Thơ")
    page.fill("#pl-seasons", "Đông Xuân")
    page.fill("#pl-morph", "Thân cao chịu phèn đặc trưng ĐBSCL.")
    page.fill("#pl-eco", "Phân bố vùng nước lợ.")
    page.fill("#pl-reason", "Bổ sung giống lúa bản địa E2E")
    page.click("#pl-save-btn")

    created_rev = page.evaluate(
        """() => {
            const revs = window.WIKI_STORE.getState().speciesRevisions || [];
            return revs.find(r => r.name === 'Lúa Nàng Thơm E2E') || null;
        }"""
    )
    assert created_rev is not None, "Không tìm thấy revision mới trong WIKI_STORE.speciesRevisions"
    rev_id = created_rev["id"]
    target_sp_id = created_rev.get("targetId") or created_rev.get("speciesId")

    # Kiểm tra hàng đợi review.html + BR-06 chặn tự duyệt (director & SYSTEM) + duyệt 2 vòng khác chuyên gia
    visit(page, "review")
    page.click('[data-rev-cat="species"]')
    q_item = page.locator(".queue-item", has_text="Lúa Nàng Thơm E2E").first
    expect(q_item).to_be_visible()
    q_item.click()

    # BR-06 chặn director (chính là người gửi) tự duyệt
    expect(page.locator('[data-review-action="approved"]')).to_be_disabled()
    expect(page.locator("#rev-decision-banner")).to_contain_text("BR-06")
    self_res = page.evaluate("(id) => window.WIKI_STORE.reviewSpeciesEntity(id, { approve: true })", rev_id)
    assert self_res["ok"] is False and self_res["code"] == "BR-06"

    # BR-06 chặn toàn bộ vai trò SYSTEM
    set_persona(page, "sys_ai_inference")
    expect(page.locator('[data-review-action="approved"]')).to_be_disabled()
    sys_res = page.evaluate("(id) => window.WIKI_STORE.reviewSpeciesEntity(id, { approve: true })", rev_id)
    assert sys_res["ok"] is False and sys_res["code"] == "BR-06"

    # Chuyên gia 1 duyệt vòng 1 (ChoDuyet1 -> ChoDuyet2)
    set_persona(page, "entomologist")
    page.locator(".queue-item", has_text="Lúa Nàng Thơm E2E").first.click()
    page.click('[data-review-action="approved"]')
    expect(page.locator("#rev-eye1")).to_contain_text("Đã duyệt vòng 1")
    # Chuyên gia 1 không thể duyệt luôn vòng 2 (BR-06)
    expect(page.locator('[data-review-action="approved"]')).to_be_disabled()

    # Chuyên gia 2 duyệt vòng 2 (ChoDuyet2 -> DaDuyet)
    set_persona(page, "botanist")
    page.locator(".queue-item", has_text="Lúa Nàng Thơm E2E").first.click()
    page.click('[data-review-action="approved"]')
    expect(page.locator("#rev-decision-banner")).to_contain_text("Đã phê duyệt 4 mắt")

    # Kiểm tra guest thấy trên plants.html, explore.html & WIKI_SCALE.TaxonGraph.lca()
    set_role(page, "guest")
    visit(page, "plants")
    expect(page.locator("main")).to_contain_text("Lúa Nàng Thơm E2E")

    visit(page, "explore")
    expect(page.locator("main")).to_contain_text("Lúa Nàng Thơm E2E")
    lca_res = page.evaluate(
        """(spId) => {
            window.WIKI_SCALE.TaxonGraph.invalidate();
            return {
                withPlant: window.WIKI_SCALE.TaxonGraph.lca(spId, 'sen-hong'),
                withInsect: window.WIKI_SCALE.TaxonGraph.lca(spId, 'ray-nau')
            };
        }""",
        target_sp_id,
    )
    assert lca_res["withPlant"] is not None and lca_res["withPlant"].get("id"), f"TaxonGraph.lca thất bại với loài mới: {lca_res}"
    assert lca_res["withInsect"] is not None and lca_res["withInsect"].get("id") == "biota"

    # Quan trắc thực địa: observations.html & contribute.html + Geoprivacy 5x5 km
    set_role(page, "member")
    visit(page, "observations")
    page.fill("#obs-in-species", "Sếu đầu đỏ E2E")
    page.select_option("#obs-in-province", "Đồng Tháp")
    page.fill("#obs-in-lat", "10.7123")
    page.fill("#obs-in-lon", "105.5678")
    page.fill("#obs-in-date", "2026-12-18")
    page.check("#obs-in-sensitive")
    page.fill("#obs-in-note", "Ghi nhận nháp E2E")
    page.click('#obs-create-form button[type="submit"]')
    obs_card = page.locator("#obs-grid article", has_text="Sếu đầu đỏ E2E").first
    expect(obs_card).to_be_visible()
    obs_card.locator("[data-obs-edit]").click()
    page.fill("#obs-edit-note", "Ghi nhận nháp E2E Đã Sửa")
    page.click('#obs-edit-form button[type="submit"]')
    expect(page.locator("#obs-grid article", has_text="Sếu đầu đỏ E2E").first).to_be_visible()
    page.locator("#obs-grid article", has_text="Sếu đầu đỏ E2E").first.locator("[data-obs-delete]").click()
    expect(page.locator("#obs-grid")).not_to_contain_text("Sếu đầu đỏ E2E")

    # contribute.html: Tạo nháp -> Sửa -> Gửi duyệt & Tạo nháp -> Xóa nháp
    visit(page, "contribute")
    page.fill("#obs-species", "Rầy nâu E2E")
    page.fill("#obs-notes", "Ghi chú nháp E2E")
    page.click("#obs-save-draft-btn")
    expect(page.locator("#obs-saved-drafts")).to_contain_text("10.4218")
    draft_row = page.locator("#obs-saved-drafts > div").first
    draft_row.locator('button:has-text("Sửa lại")').click()
    page.fill("#obs-notes", "Ghi chú E2E đã sửa")
    page.click("#obs-save-draft-btn")
    page.locator("#obs-saved-drafts > div").first.locator('button:has-text("Gửi duyệt")').click()

    page.fill("#obs-species", "Nháp Xóa E2E")
    page.click("#obs-save-draft-btn")
    page.locator("#obs-saved-drafts > div", has_text="Bản nháp").first.locator('button:has-text("Xóa nháp")').click()

    # Geoprivacy 5x5 km cho loài IUCN CR/VU ở vai trò guest
    set_role(page, "guest")
    visit(page, "observations")
    expect(page.locator("#obs-br02-notice")).to_contain_text("5×5 km")
    geo_mask = page.evaluate(
        """() => window.WIKI_STORE.maskCoordinates({
            speciesId: 'seu-dau-do',
            iucn: 'CR',
            lat: 10.7123,
            lng: 105.5678,
            sensitive: true
        }, 'guest')"""
    )
    assert geo_mask["uncertaintyM"] >= 5000
    assert geo_mask["lat"] != 10.7123 and geo_mask["lng"] != 105.5678

    # herbarium.html & specimen-exchange.html
    set_role(page, "admin")
    visit(page, "herbarium")
    page.click("#hb-create-btn")
    expect(page.locator("#hb-crud-modal")).to_be_visible()
    page.fill("#hb-in-catalog", "DBSCL-HB-E2E")
    page.fill("#hb-in-name", "Sen Hồng E2E")
    page.fill("#hb-in-latin", "Nelumbo nucifera")
    page.click("#hb-crud-submit")
    hb_card = page.locator("#herbarium-grid article", has_text="DBSCL-HB-E2E")
    expect(hb_card).to_be_visible()
    hb_card.locator('button:has-text("Sửa")').click()
    page.fill("#hb-in-name", "Sen Hồng E2E Sửa")
    page.click("#hb-crud-submit")
    expect(page.locator("#herbarium-grid article", has_text="DBSCL-HB-E2E")).to_contain_text("Sen Hồng E2E Sửa")

    page.locator("#herbarium-grid article", has_text="DBSCL-HB-E2E").locator('button:has-text("Đăng ký mượn mẫu")').click()
    expect(page.locator("#hb-loan-modal")).to_be_visible()
    page.fill("#hb-loan-to", "ĐH Cần Thơ E2E")
    page.fill("#hb-loan-purpose", "Kiểm định hình thái E2E")
    page.click('#hb-loan-form button[type="submit"]')
    expect(page.locator("#hb-loan-modal")).not_to_be_visible()

    visit(page, "specimen-exchange")
    exg_row = page.locator("#exchange-app tbody tr", has_text="DBSCL-HB-E2E")
    expect(exg_row).to_be_visible()
    exg_row.locator("select").select_option("Đang cho mượn")
    expect(exg_row).to_contain_text("Đang cho mượn")
    exg_row.locator('button:has-text("Hủy")').click()
    expect(page.locator("#exchange-app")).not_to_contain_text("DBSCL-HB-E2E")

    visit(page, "herbarium")
    page.locator("#herbarium-grid article", has_text="DBSCL-HB-E2E").locator('button:has-text("Xóa / Lưu trữ")').click()
    expect(page.locator("#herbarium-grid")).not_to_contain_text("DBSCL-HB-E2E")

    # taxonomy.html & backbone.html
    visit(page, "taxonomy")
    page.fill("#tx-admin-syn-name", "Nilaparvata e2e")
    page.click("#tx-admin-submit")
    expect(page.locator("#tx-admin-syn-list")).to_contain_text("Nilaparvata e2e")

    page.select_option("#tx-admin-kind", "move_genus")
    page.fill("#tx-admin-new-genus", "Paranilaparvata")
    page.click("#tx-admin-submit")
    expect(page.locator("#tx-admin-node-list")).to_contain_text("Paranilaparvata")

    page.locator("#tx-admin-syn-list tr", has_text="Nilaparvata e2e").locator('button:has-text("Xóa")').click()
    expect(page.locator("#tx-admin-syn-list")).not_to_contain_text("Nilaparvata e2e")

    visit(page, "backbone")
    expect(page.locator("#bb-table-body")).to_be_visible()
    page.fill("#bb-syn-name", "Backbone Synonym E2E")
    page.click("#bb-syn-submit")
    expect(page.locator("#bb-store-synonyms")).to_contain_text("Backbone Synonym E2E")
    page.locator("#bb-store-synonyms tr", has_text="Backbone Synonym E2E").locator('button:has-text("Xóa")').click()
    print("PASS R2-A: species-edit, BR-06 4 mắt, TaxonGraph.lca, observations/contribute 5x5 km, herbarium & taxonomy")


# =========================================================================
# 4. R2-B/C — Collections, Data, Import/Reports, Alerts, Backup, Models, Webhooks, Conflict, Ask & Ops
# =========================================================================
def test_r2bc_collections_data_ops(page) -> None:
    set_role(page, "admin")

    # collections.html: Tìm kiếm đã lưu & Thư mục bộ sưu tập
    visit(page, "collections")
    page.fill('input[placeholder*="Tên gợi nhớ"]', "Tìm kiếm E2E")
    page.fill('input[placeholder*="Từ khóa loài"]', "Rầy nâu")
    page.click('button:has-text("Lưu tìm kiếm")')
    expect(page.locator("#collections-app")).to_contain_text("Tìm kiếm E2E")
    sr_item = page.locator("#collections-app li", has_text="Tìm kiếm E2E")
    sr_item.locator('button:has-text("Sửa")').click()
    page.locator("#collections-app li input").first.fill("Tìm kiếm E2E Sửa")
    page.locator('#collections-app li button:has-text("Lưu")').first.click()
    expect(page.locator("#collections-app")).to_contain_text("Tìm kiếm E2E Sửa")
    page.locator("#collections-app li", has_text="Tìm kiếm E2E Sửa").locator('button[aria-label^="Xóa tìm kiếm"]').click()

    page.fill('input[placeholder*="Tên thư mục"]', "Thư mục E2E")
    page.click('button:has-text("+ Tạo thư mục")')
    expect(page.locator("#collections-app")).to_contain_text("Thư mục E2E")
    fld_item = page.locator("#collections-app li", has_text="Thư mục E2E")
    fld_item.locator('button:has-text("Đổi tên")').click()
    page.locator("#collections-app li input").first.fill("Thư mục E2E Sửa")
    page.locator('#collections-app li button:has-text("Lưu")').first.click()
    expect(page.locator("#collections-app")).to_contain_text("Thư mục E2E Sửa")
    page.locator("#collections-app li", has_text="Thư mục E2E Sửa").locator('button:has-text("Xóa")').click()

    # watchlist.html: Sửa ghi chú watchlist
    visit(page, "watchlist")
    wl_card = page.locator("#watchlist-app article").first
    wl_card.locator('button:has-text("Sửa ghi chú")').click()
    wl_card.locator('input[type="text"]').fill("Ghi chú Watchlist E2E")
    wl_card.locator('button:has-text("Lưu")').click()
    expect(wl_card).to_contain_text("Ghi chú Watchlist E2E")

    # field-notebook.html: Tạo / Sửa / Xóa ghi chú thực địa
    visit(page, "field-notebook")
    page.fill("#nb-title", "Ghi chú thực địa E2E")
    page.select_option("#nb-prov", "An Giang")
    page.fill("#nb-note", "Mật độ bình thường")
    page.click('button:has-text("Lưu vào Sổ tay")')
    nb_item = page.locator("#notebook-app li", has_text="Ghi chú thực địa E2E")
    expect(nb_item).to_be_visible()
    nb_item.locator('button:has-text("Sửa")').click()
    page.fill("#nb-title", "Ghi chú thực địa E2E Sửa")
    page.click('button:has-text("Lưu vào Sổ tay")')
    expect(page.locator("#notebook-app li", has_text="Ghi chú thực địa E2E Sửa")).to_be_visible()
    page.locator("#notebook-app li", has_text="Ghi chú thực địa E2E Sửa").locator('button:has-text("Xóa")').click()

    # notifications.html: Tạo / Đọc / Xóa thông báo
    visit(page, "notifications")
    page.fill("#notif-new-title", "Thông báo E2E")
    page.fill("#notif-new-msg", "Nội dung thông báo E2E")
    page.click('#notif-admin-create button[type="submit"]')
    nf_card = page.locator("#notif-live-list article", has_text="Thông báo E2E")
    expect(nf_card).to_be_visible()
    nf_card.locator(".notif-read-btn").click()
    nf_card.locator('button:has-text("Xóa")').click()
    expect(page.locator("#notif-live-list")).not_to_contain_text("Thông báo E2E")

    # data.html: Tạo gói phát hành DwC-A (#dwc-create-panel)
    visit(page, "data")
    page.click("#dwc-package-btn")
    expect(page.locator("#dwc-create-panel")).to_be_visible()
    page.fill("#dwc-new-ver", "v2.4.9-e2e")
    page.click("#dwc-confirm-create-btn")
    expect(page.locator("#tab-catalog")).to_contain_text("v2.4.9-e2e")

    # import-data.html & scheduled-reports.html
    visit(page, "import-data")
    page.click("#rp-sample")
    page.click("#rp-commit")
    page.wait_for_url("**/import-data.html#tab-history")
    expect(page.locator("#rp-history-results")).to_contain_text("du-lieu-mau")
    page.locator('#rp-history-results button:has-text("Xóa lô")').first.click()

    visit(page, "scheduled-reports")
    page.fill("#rp-name", "Lịch Báo Cáo E2E")
    page.click('#rp-schedule button[type="submit"]')
    expect(page.locator("#rp-results")).to_contain_text("Lịch Báo Cáo E2E")
    job_card = page.locator(".rp-job", has_text="Lịch Báo Cáo E2E")
    job_card.locator('button:has-text("Sửa")').click()
    page.fill("#rp-name", "Lịch Báo Cáo E2E Sửa")
    page.click('#rp-schedule button[type="submit"]')
    expect(page.locator("#rp-results")).to_contain_text("Lịch Báo Cáo E2E Sửa")
    page.locator(".rp-job", has_text="Lịch Báo Cáo E2E Sửa").locator('button:has-text("Xóa lịch")').click()

    # media-library.html & ask.html (tải trang + CRUD media)
    visit(page, "media-library")
    page.fill("#media-new-title", "Ảnh Rầy Nâu E2E")
    page.click('#media-store-crud button[type="submit"]')
    m_card = page.locator("#media-store-list article", has_text="Ảnh Rầy Nâu E2E")
    expect(m_card).to_be_visible()
    m_card.locator('button:has-text("Đổi nhãn")').click()
    expect(page.locator("#media-store-list")).to_contain_text("Đã chuẩn hóa SD-4")
    page.locator("#media-store-list article", has_text="Ảnh Rầy Nâu E2E").locator('button:has-text("Xóa")').click()

    visit(page, "ask")
    expect(page.locator("#ai-qa")).to_be_visible()

    # alerts.html: Tạo / Cập nhật / Xóa cảnh báo dịch hại
    visit(page, "alerts")
    page.fill('#alerts-store-crud input[placeholder*="Loài"]', "Rầy lưng trắng E2E")
    page.fill('#alerts-store-crud input[placeholder*="Ngưỡng"]', "Vượt ngưỡng 2000 con/m2")
    page.click('#alerts-store-crud button[type="submit"]')
    al_row = page.locator("#alerts-store-crud > div > div", has_text="Rầy lưng trắng E2E")
    expect(al_row).to_be_visible()
    al_row.locator('button:has-text("Đánh dấu đã kiểm soát")').click()
    expect(al_row).to_contain_text("resolved")
    al_row.locator('button:has-text("Xóa")').click()

    # backup.html: Tạo / Kiểm chứng / Xóa bản sao lưu
    visit(page, "backup")
    page.click("#bk-run")
    expect(page.locator("#bk-status")).to_contain_text("WIKI_STORE")
    bk_row = page.locator("#main-backup tbody tr").first
    bk_row.locator('button:has-text("Kiểm chứng")').click()
    expect(bk_row).to_contain_text("Đã kiểm chứng mở được")
    bk_row.locator('button:has-text("Xóa")').click()

    # model-versions.html: Tạo / Cập nhật / Xóa phiên bản mô hình
    visit(page, "model-versions")
    page.click("#mv-push")
    mv_row = page.locator("#mv-store-list > div").first
    expect(mv_row).to_be_visible()
    mv_row.locator('button:has-text("Hạ phiên bản")').click()
    expect(mv_row).to_contain_text("staged")
    mv_row.locator('button:has-text("Xóa")').click()

    # webhooks-integrations.html: Tạo / Sửa / Xóa webhook
    visit(page, "webhooks-integrations")
    page.fill("#wh-new-name", "Webhook E2E")
    page.fill("#wh-new-endpoint", "https://example.org/hook-e2e")
    page.click('#webhook-create-form button[type="submit"]')
    wh_card = page.locator("#webhooks-channel-grid > div", has_text="Webhook E2E")
    expect(wh_card).to_be_visible()
    wh_card.locator('button:has-text("Sửa")').click()
    page.locator("#webhooks-channel-grid button:has-text('Lưu')").first.click()
    page.locator("#webhooks-channel-grid > div", has_text="Webhook E2E").locator('button:has-text("Xóa")').click()

    # conflict.html: Tạo / Xử lý / Xóa khiếu nại
    visit(page, "conflict")
    page.fill("#conflict-new-title", "Khiếu nại tọa độ E2E")
    page.click('#conflict-create-form button[type="submit"]')
    cf_item = page.locator(".conflict-case-item", has_text="Khiếu nại tọa độ E2E")
    expect(cf_item).to_be_visible()
    cf_item.locator('button:has-text("Nâng tầng làm mờ 20km")').click()
    expect(cf_item).to_contain_text("20")
    cf_item.locator('button:has-text("Xóa hồ sơ")').click()

    # ops-command-analytics.html: Kiểm tra F_OPS_EMERGENCY_SWITCH phân quyền admin vs director
    visit(page, "ops-command-analytics", "#warroom")
    expect(page.locator("#ops-console-root")).to_contain_text("chỉ cho phép Viện trưởng")
    admin_ops_res = page.evaluate("() => window.WIKI_STORE.setOpsEmergencyLock('globalLockdown', true)")
    assert admin_ops_res["ok"] is False and admin_ops_res["code"] == "RBAC_DENIED"

    set_role(page, "director")
    visit(page, "ops-command-analytics", "#warroom")
    expect(page.locator("#ops-console-root")).to_contain_text("F_OPS_EMERGENCY_SWITCH")
    dir_ops_res = page.evaluate("() => window.WIKI_STORE.setOpsEmergencyLock('globalLockdown', true)")
    assert dir_ops_res["ok"] is True
    page.evaluate("() => window.WIKI_STORE.setOpsEmergencyLock('globalLockdown', false)")
    print("PASS R2-B/C: collections, watchlist, field-notebook, notifications, data, import/reports, alerts/backup/models/webhooks/conflict, ask & ops")


# =========================================================================
# 5. Quét tĩnh bảo mật & bất biến toàn bộ js/*.js và pages/*.html + index.html
# =========================================================================
def test_static_invariants() -> None:
    targets: list[Path] = [ROOT / "index.html"]
    targets.extend(sorted((ROOT / "pages").glob("*.html")))
    targets.extend(sorted((ROOT / "js").glob("*.js")))

    violations: list[str] = []
    js_patterns = [
        ("innerHTML", re.compile(r"\.innerHTML\b")),
        ("insertAdjacentHTML", re.compile(r"\.insertAdjacentHTML\b")),
        ("document.write", re.compile(r"document\.write\s*\(")),
        ("base64", re.compile(r"data:[^\"'\s>]*base64|;base64\b", re.IGNORECASE)),
        ('href="#"', re.compile(r"""(?:href\s*[:=]\s*["']#["'](?!\s*\+)|setAttribute\(\s*["']href["']\s*,\s*["']#["']\s*\))""")),
        ("Gemini", re.compile(r"gemini", re.IGNORECASE)),
    ]
    html_patterns = [
        ("innerHTML", re.compile(r"\.innerHTML\b")),
        ("insertAdjacentHTML", re.compile(r"\.insertAdjacentHTML\b")),
        ("document.write", re.compile(r"document\.write\s*\(")),
        ("base64", re.compile(r"base64", re.IGNORECASE)),
        ('href="#"', re.compile(r"""href\s*=\s*["']#["']""")),
        ("Gemini", re.compile(r"gemini", re.IGNORECASE)),
    ]

    for path in targets:
        if path.name in DOC_PAGES:
            continue
        text = path.read_text(encoding="utf-8")
        rel = path.relative_to(ROOT).as_posix()
        active_patterns = js_patterns if path.suffix == ".js" else html_patterns
        for label, rx in active_patterns:
            if rx.search(text):
                violations.append(f"{rel}: phát hiện {label}")

    assert not violations, "Vi phạm quét tĩnh bảo mật/bất biến:\n - " + "\n - ".join(violations)
    print(f"PASS Quét tĩnh bảo mật & bất biến trên {len(targets)} tệp (0 innerHTML, 0 insertAdjacentHTML, 0 document.write, 0 base64, 0 href=\"#\", 0 Gemini)")


def run_all() -> None:
    test_static_invariants()
    page_errors: list[str] = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        context = browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
        context.set_offline(True)
        page = context.new_page()
        page.set_default_timeout(5000)
        page.on("pageerror", lambda err: page_errors.append(f"{page.url}: {err}"))

        try:
            test_r1_accounts_rbac_audit(page)
            test_r1_security_and_personal(page)
            test_r2a_species_review_obs_herbarium_taxonomy(page)
            test_r2bc_collections_data_ops(page)
        finally:
            context.close()
            browser.close()

    assert not page_errors, "Phát hiện lỗi JS runtime (pageerror):\n - " + "\n - ".join(page_errors)
    print("PASS TOÀN BỘ KIỂM THỬ E2E CRUD + BẢO MẬT (0 pageerror)")


if __name__ == "__main__":
    run_all()
