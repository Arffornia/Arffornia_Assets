// The bones a game has to move, in the two groups that are drawn apart (a draw holds 127 matrices). Shared by the page, the count and the export.
export const CORE = /^(ship|booster_[lr]|b[tx]_[lr]|sg_\w+|nm_\w+|bell[13]|bst|clamp_[lr]\d|gridfin_\w+|gf_yaw\w*|flap_[lr]|door_[lr]|load\d+|badge\d|mark\d|soot2?_\w+|frost_(ship|l|r)|hold\d|tw_top|bay\d|carriage|arms|arm_[lr]|fore_[lr]|head_[lr]|jaw_[lr]|finger_[lr]|claw_\w+|counterweight|winch|cable_[lr]|tl_on\d|cd_on\d|slew|boom|trolley|hang|rope|hook|sling|hose_\w+|fl_\w+|mv_\w+)$/;
export const GROUND = /^(stand\d|pal\d|unit\d_\d|cur\d_\d|scale\d|miss\d|lp_\w+|lever|lv_guard|bar_[lr](_arm)?|frost_t[lr]|in_\w+|plot_\w+|pipes_\w+|ground_\d|kerb_\w+|wheel|pinion|portk(_gear)?|rope_g|sheave|pump|psi|lvl_\w+|cap_\d|amps|knife)$/;
// of those, the ones that only wait for a level and then never change: they melt into the fixed mesh of their level
export const LEVEL_ONLY = /^(bst|bay\d|tw_top|arms|bell[13]|b[tx]_[lr]|sg_\w+|nm_\w+|mv_l\d\w*|stand\d|in_\w+|plot_\w+|pipes_\w+|ground_\d|kerb_\w+|bar_[lr]|portk|gf_yaw\w*|lp_(?!q\d_arm$)\w+)$/;
export const isBone = (n) => CORE.test(n) || GROUND.test(n);
