import { useRequestHeaders } from "#app";
import { extractCookie } from "~/utils/cookie";
import { resolveAcceptLanguage } from "~/utils/resolve-accept-language/resolve-accept-language";

const en = {
  common: {
    user_id: "Username",
    user_role: "Role",
    user_role_admin: "Admin",
    user_role_standard: "Standard",
    user_role_disabled: "Disabled",
    server_user: "Server User",
    server_id: "Server Name",
    server_address: "Server Address",
    created_at: "Created At",
    ssh_key_id: "Fingerprint",
    ssh_key_display_name: "Display Name",
    edit: "Edit",
    delete: "Delete",
    cancel: "Cancel",
    confirm: "Confirm",
    close: "Close",
    clear: "Clear",
    search: "Search...",
    username: "Username",
    password: "Password",
    submit: "Submit",
    sign_out: "Sign Out",
    sign_in: "Sign In",
    required: "Required",
    empty: "Nothing here yet",
    no_matches: "No matching records",
    copied: "Copied to clipboard",
  },
  dashboard: {
    command_example: "Command Example",
    intro:
      "Connect with the command shown in the table. The <code>SERVER_USER@SERVER_NAME</code> part is sent to Bunker as the SSH user and selects the target server. A <code>*</code> grant is shown as <code>root</code> in the example.",
    title: "Dashboard",
    copy: "Copy",
    ssh_address: "Bunker SSH Address",
    ssh_address_hint: "Configure ui.ssh_host in config.yaml to display your Bunker SSH hostname.",
  },
  servers: {
    add_update_server: "Add / Update Server",
    editing: "Editing {id}",
    title: "Servers",
    input_server_id: "e.g. web-prod-01",
    input_server_address: "e.g. 10.0.0.10:22",
    view_authorized_keys: "View Authorized Keys",
    authorized_keys_title: "Bunker Client Public Keys",
    open_raw: "Open Raw",
    intro_authorized_keys:
      "To allow Bunker to relay SSH connections to this server, add these public keys to the target user's <code>$HOME/.ssh/authorized_keys</code> file. Bunker pins the server host key on first connection and refuses the session if that key changes.",
    confirm_delete: "Delete server {id}? Recorded host keys for this server will also be removed.",
    saved: "Server saved",
    deleted: "Server deleted",
    host_key: "Host Key",
    host_key_empty: "Not recorded yet",
    reset_host_key: "Reset",
    confirm_reset_host_key:
      "Forget the recorded host key for {id}? The next connection will trust the key the server presents.",
    host_key_reset: "Host key reset",
  },
  users: {
    title: "Users",
    add_update_user: "Add / Update User",
    input_user_id: "e.g. alice",
    input_password: "At least 6 characters",
    password_rule: "At least 6 characters. Submitting an existing username resets their password and revokes active sessions.",
    revoke_admin: "Revoke Admin",
    assign_admin: "Assign Admin",
    disable: "Disable",
    enable: "Enable",
    grants: "Grants",
    last_active: "Last Active",
    current: "You",
    confirm_update: "Confirm to {actions} for user {id}?",
    saved: "User saved",
    updated: "User updated",
  },
  grants: {
    title: "Grants",
    back_to_users: "Back to Users",
    add_grant: "Add Grant",
    server_user_placeholder: "e.g. root or *",
    server_id_placeholder: "e.g. web-* or *",
    intro_asterisk: "The asterisk (*) is a wildcard that matches any server user or server name.",
    confirm_delete: "Delete grant {target}?",
    saved: "Grant added",
    deleted: "Grant deleted",
  },
  ssh_keys: {
    title: "SSH Keys",
    add_ssh_key: "Add SSH Key",
    public_key: "Public Key",
    input_display_name: "e.g. Work Laptop",
    input_public_key: "Paste ssh-ed25519, ecdsa-sha2-*, or ssh-rsa public key",
    confirm_delete: "Delete this SSH key? Connections using it will be rejected immediately.",
    saved: "SSH key saved",
    deleted: "SSH key deleted",
    copy_fingerprint: "Copy fingerprint",
  },
  profile: {
    title: "Profile",
    update_password: "Update Password",
    password_updated: "Password updated successfully",
    old_password: "Old Password",
    input_old_password: "Enter current password",
    new_password: "New Password",
    input_new_password: "At least 6 characters",
    repeat_password: "Repeat Password",
    input_repeat_password: "Repeat new password",
    confirm_sign_out: "Sign out of your current session?",
    password_too_short: "Must be at least 6 characters",
    password_not_match: "Passwords do not match",
    session_info: "Current Session",
    user_agent: "Client",
    signed_in_at: "Signed In",
  },
  auth: {
    subtitle: "SSH Bastion & Access Control",
    not_signed_in: "You are not signed in",
    not_admin: "Admin access is required",
    session_expired: "Session expired, please sign in again",
  },
};

const zh: typeof en = {
  common: {
    user_id: "用户名",
    user_role: "角色",
    user_role_admin: "管理员",
    user_role_standard: "普通用户",
    user_role_disabled: "已禁用",
    server_user: "服务器用户",
    server_id: "服务器名称",
    created_at: "创建时间",
    server_address: "服务器地址",
    ssh_key_display_name: "显示名称",
    ssh_key_id: "指纹",
    edit: "编辑",
    delete: "删除",
    cancel: "取消",
    confirm: "确认",
    close: "关闭",
    clear: "清空",
    search: "搜索...",
    username: "用户名",
    password: "密码",
    submit: "提交",
    sign_out: "登出",
    sign_in: "登录",
    required: "必填",
    empty: "暂无数据",
    no_matches: "没有匹配的记录",
    copied: "已复制到剪贴板",
  },
  dashboard: {
    command_example: "命令示例",
    intro:
      "使用表格中的命令连接。其中 <code>服务器用户@服务器名称</code> 会作为 SSH 用户发给 Bunker，用来选择目标服务器。<code>*</code> 授权在示例里显示为 <code>root</code>。",
    title: "工作台",
    copy: "复制",
    ssh_address: "Bunker SSH 地址",
    ssh_address_hint: "在 config.yaml 中配置 ui.ssh_host 后可显示实际的堡垒机地址。",
  },
  servers: {
    add_update_server: "添加 / 更新服务器",
    editing: "正在编辑 {id}",
    title: "服务器管理",
    input_server_id: "例如 web-prod-01",
    input_server_address: "例如 10.0.0.10:22",
    view_authorized_keys: "查看客户端公钥",
    authorized_keys_title: "Bunker 客户端公钥",
    open_raw: "打开原文",
    intro_authorized_keys:
      "为了让服务器的 SSH 连接可以被 Bunker 中继，请将以下公钥添加到目标服务器用户的 <code>$HOME/.ssh/authorized_keys</code> 文件中。Bunker 会在首次连接时记录主机密钥，如果密钥发生变化则拒绝连接。",
    confirm_delete: "确认删除服务器 {id}？已记录的该服务器主机密钥也将一并清除。",
    saved: "服务器已保存",
    deleted: "服务器已删除",
    host_key: "主机密钥",
    host_key_empty: "尚未记录",
    reset_host_key: "重置",
    confirm_reset_host_key: "忘记 {id} 已记录的主机密钥？下次连接会信任服务器出示的密钥。",
    host_key_reset: "主机密钥已重置",
  },
  users: {
    title: "用户管理",
    add_update_user: "添加 / 更新用户",
    input_user_id: "例如 alice",
    input_password: "至少 6 个字符",
    password_rule: "至少 6 个字符。提交已有用户名将重置其密码并注销其所有活跃会话。",
    assign_admin: "授予管理员",
    revoke_admin: "撤销管理员",
    enable: "启用",
    disable: "禁用",
    grants: "授权",
    last_active: "最近活跃",
    current: "当前用户",
    confirm_update: "确认对用户 {id} 执行：{actions}？",
    saved: "用户已保存",
    updated: "用户状态已更新",
  },
  grants: {
    title: "授权管理",
    back_to_users: "返回用户管理",
    add_grant: "添加授权",
    server_user_placeholder: "例如 root 或 *",
    server_id_placeholder: "例如 web-* 或 *",
    intro_asterisk: "星号 (*) 是通配符，匹配任意服务器用户或服务器名称。",
    confirm_delete: "确认删除授权 {target}？",
    saved: "授权已添加",
    deleted: "授权已删除",
  },
  ssh_keys: {
    title: "SSH 公钥",
    add_ssh_key: "添加 SSH 公钥",
    public_key: "公钥",
    input_display_name: "例如 公司笔记本",
    input_public_key: "粘贴 ssh-ed25519、ecdsa-sha2-* 或 ssh-rsa 公钥",
    confirm_delete: "确认删除这把公钥？使用该公钥的 SSH 连接将立即被拒绝。",
    saved: "公钥已保存",
    deleted: "公钥已删除",
    copy_fingerprint: "复制指纹",
  },
  profile: {
    title: "个人资料",
    update_password: "更新密码",
    password_updated: "密码更新成功",
    old_password: "旧密码",
    input_old_password: "输入当前密码",
    new_password: "新密码",
    input_new_password: "至少 6 个字符",
    repeat_password: "重复密码",
    input_repeat_password: "再次输入新密码",
    confirm_sign_out: "确认退出当前登录会话？",
    password_too_short: "至少 6 个字符",
    password_not_match: "两次输入不一致",
    session_info: "当前会话",
    user_agent: "客户端",
    signed_in_at: "登录时间",
  },
  auth: {
    subtitle: "SSH 堡垒机与访问控制",
    not_signed_in: "尚未登录",
    not_admin: "需要管理员权限",
    session_expired: "登录会话已过期，请重新登录",
  },
};

type LocaleMessages = typeof en;

const i18nData: {
  langs: readonly string[];
  langNames: Record<string, string>;
  messages: Record<string, LocaleMessages>;
} = {
  langs: ["en-US", "zh-CN"] as const,
  langNames: {
    "en-US": "English",
    "zh-CN": "简体中文",
  },
  messages: { "en-US": en, "zh-CN": zh },
};

function validLang(candidate?: string): string | undefined {
  if (candidate && i18nData.langs.includes(candidate)) {
    return candidate;
  }
  return undefined;
}

const i18nDetectors: Array<() => string | undefined> = [
  function () {
    const cookie = useRequestHeaders(["cookie"])["cookie"] || "";
    if (cookie) {
      return validLang(extractCookie(cookie, "lang"));
    }
    return undefined;
  },
  function () {
    if (typeof window !== "undefined") {
      return validLang(extractCookie(window.document.cookie, "lang"));
    }
    return undefined;
  },
  function () {
    const accept = useRequestHeaders(["accept-language"])["accept-language"] || "";
    if (accept) {
      return resolveAcceptLanguage(accept, i18nData.langs, i18nData.langs[0] ?? "en-US");
    }
    return undefined;
  },
  function () {
    if (typeof window !== "undefined") {
      const accept = window.navigator.languages.join(", ");
      if (accept) {
        return resolveAcceptLanguage(accept, i18nData.langs, i18nData.langs[0] ?? "en-US");
      }
    }
    return undefined;
  },
];

export default defineNuxtPlugin(() => {
  let lang = "";

  for (const detector of i18nDetectors) {
    lang = detector() || "";
    if (lang) {
      break;
    }
  }

  if (!validLang(lang)) {
    lang = i18nData.langs[0] ?? "en-US";
  }

  return {
    provide: {
      lang,
      langs: i18nData.langs,
      langNames: i18nData.langNames,
      t: (key: string): string => {
        const splits = key.split(".");
        let v: unknown = i18nData.messages[lang];
        for (const item of splits) {
          if (v && typeof v === "object") {
            v = (v as Record<string, unknown>)[item];
          } else {
            v = undefined;
          }
          if (v === undefined) {
            return "<MISSING: " + key + ">";
          }
        }
        return typeof v === "string" ? v : "<MISSING: " + key + ">";
      },
    },
  };
});
