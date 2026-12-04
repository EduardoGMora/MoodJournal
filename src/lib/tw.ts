type ClassName = string | false | null | undefined;

export function cx(...classNames: ClassName[]): string {
  return classNames.filter(Boolean).join(" ");
}

export const tw = {
  shared: {
    eyebrow: "text-[10px] font-semibold tracking-[0.16em] text-[#5e665f]",
    heading:
      "mt-[9px] mb-[8px] font-serif text-[clamp(32px,4.2vw,45px)] font-medium leading-[1.08] tracking-[-0.035em] max-[520px]:text-[31px]",
    headingCopy: "mb-0 text-[13px] leading-[1.55] text-muted max-[520px]:text-[12px]",
    pageHeading:
      "flex items-center justify-between gap-[22px] max-[520px]:items-start max-[520px]:flex-wrap",
    panel: "mx-auto w-full max-w-[980px]",
    card:
      "rounded-[18px] border border-[#c2c8c1]/60 bg-white shadow-[0_3px_10px_rgba(27,28,25,0.055)]",
    error: "text-[#a13d39]",
    success: "text-[#4b7656]",
    message: "mt-[11px] text-[12px] leading-[1.45]",
    primaryButton:
      "inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border border-[#163323] bg-[#163323] px-[19px] text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(22,51,35,0.12)] transition-[background,transform,box-shadow] duration-[140ms] enabled:hover:-translate-y-px enabled:hover:bg-[#304d3b] enabled:hover:shadow-[0_7px_16px_rgba(22,51,35,0.18)] disabled:cursor-not-allowed disabled:opacity-[0.58]",
    compactButton:
      "inline-flex min-h-[39px] items-center justify-center gap-[7px] whitespace-nowrap rounded-lg px-[14px]",
    subtleButton:
      "cursor-pointer whitespace-nowrap rounded-full border border-[#c2c8c1] bg-white px-[13px] py-[8px] text-[11px] text-green-dark transition-[background,border-color] duration-[140ms] hover:border-[#727973] hover:bg-[#f5f3ee] max-[520px]:p-[7px] max-[520px]:text-[10px]",
    textButton:
      "cursor-pointer border-0 bg-transparent py-2 text-[12px] text-green-dark",
    field:
      "mt-[9px] block w-full rounded-[12px] border border-[#c2c8c1] bg-white px-[12px] py-[11px] text-[13px] leading-[1.5] text-ink placeholder:text-[#727973] focus:border-[#496546] focus:shadow-[0_0_0_3px_rgba(73,101,70,0.13)] focus:outline-none",
    formLabel: "block text-[11px] font-semibold text-[#424843]",
  },
  app: {
    journalPage:
      "mx-auto min-h-screen w-[min(1120px,calc(100%_-_48px))] max-[1100px]:w-[min(100%_-_40px,900px)] max-[1100px]:pb-[100px] max-[760px]:w-[min(100%_-_32px,620px)] max-[520px]:w-[min(100%_-_28px,440px)] max-[520px]:pb-[100px]",
    topbar:
      "relative flex min-h-[82px] items-center justify-between gap-5 border-b border-[#c2c8c1]/35 max-[1100px]:min-h-[70px] max-[520px]:min-h-[65px]",
    brand:
      "inline-flex shrink-0 items-center font-serif text-[28px] tracking-[-0.045em] text-ink no-underline max-[520px]:text-[22px]",
    accountArea:
      "flex min-w-0 flex-[0_1_auto] items-center gap-[15px] max-[520px]:gap-[9px]",
    accountProfileButton:
      "grid size-[38px] shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border border-white/85 bg-[#e9f4eb] p-0 text-[14px] font-semibold text-green-dark shadow-[0_3px_10px_rgba(27,28,25,0.10)] transition-[transform,box-shadow] duration-[160ms] hover:-translate-y-px hover:shadow-[0_5px_13px_rgba(27,28,25,0.16)] max-[520px]:size-[34px]",
    accountAvatar: "size-full rounded-full object-cover",
    accountAvatarInitial: "grid size-full place-items-center",
    signOutButton:
      "cursor-pointer border-0 bg-transparent p-0 text-[12px] text-green-dark max-[520px]:text-[11px]",
    floatingTabs:
      "absolute left-1/2 top-1/2 z-20 flex h-[58px] w-[460px] -translate-x-1/2 -translate-y-1/2 items-stretch gap-0 rounded-full border border-white/75 bg-[rgba(226,235,227,0.96)] p-[5px] shadow-[0_14px_38px_rgba(27,28,25,0.16),inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(73,101,70,0.16)] supports-[backdrop-filter]:bg-[rgba(174,205,185,0.38)] supports-[backdrop-filter]:backdrop-blur-[38px] supports-[backdrop-filter]:backdrop-saturate-[200%] max-[1100px]:fixed max-[1100px]:top-auto max-[1100px]:bottom-[calc(12px_+_env(safe-area-inset-bottom))] max-[1100px]:left-[12px] max-[1100px]:right-[12px] max-[1100px]:h-[72px] max-[1100px]:w-auto max-[1100px]:translate-x-0 max-[1100px]:translate-y-0 max-[1100px]:bg-[rgba(226,235,227,0.96)] max-[1100px]:shadow-[0_16px_42px_rgba(27,28,25,0.20),inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(73,101,70,0.16)] max-[1100px]:supports-[backdrop-filter]:bg-[rgba(174,205,185,0.38)] max-[1100px]:supports-[backdrop-filter]:backdrop-blur-[40px] max-[1100px]:supports-[backdrop-filter]:backdrop-saturate-[205%]",
    tabButton:
      "relative z-[2] flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-transparent px-2 text-[12px] font-medium text-[#505b52] transition-[color,transform] duration-[180ms] hover:text-green-dark max-[1100px]:min-h-[60px] max-[1100px]:flex-col max-[1100px]:gap-[4px] max-[1100px]:px-[3px] max-[1100px]:py-[5px] max-[1100px]:text-[10px]",
    tabActive:
      "font-semibold text-[#354a3e]",
    tabIndicator:
      "pointer-events-none absolute top-[5px] bottom-[5px] left-[5px] z-0 w-[calc((100%-10px)/4)] rounded-full border border-white/95 bg-[linear-gradient(135deg,rgba(255,255,255,0.68),rgba(210,231,216,0.34))] shadow-[0_4px_14px_rgba(27,28,25,0.13),inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(73,101,70,0.10)] transition-transform duration-[360ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] supports-[backdrop-filter]:backdrop-blur-[22px]",
    tabSpecular:
      "pointer-events-none absolute inset-[1px] z-[1] rounded-[inherit] bg-[linear-gradient(180deg,rgba(255,255,255,0.78),rgba(255,255,255,0.18)_38%,rgba(184,216,196,0.10)_72%,transparent)]",
    tabIcon: "size-[18px] shrink-0 max-[1100px]:size-[21px]",
    tabContent:
      "px-0 pb-2 pt-[38px] max-[1100px]:pt-[31px] max-[520px]:pt-[27px]",
    globalMessage: "mx-auto mt-4 max-w-[760px]",
    footer:
      "py-[27px] text-center font-serif text-[13px] italic text-[#727973] max-[520px]:py-[19px] max-[520px]:text-[11px]",
    loadingScreen:
      "grid min-h-screen place-items-center p-6 font-serif text-[19px] text-muted",
    screenCenter: "grid min-h-screen place-items-center p-6",
    srOnly:
      "absolute size-px overflow-hidden [clip:rect(0,0,0,0)] whitespace-nowrap [clip-path:inset(50%)]",
    emptyState:
      "rounded-[17px] border border-[#c2c8c1]/60 bg-white p-[22px] text-center text-[12px] text-muted shadow-[0_3px_9px_rgba(27,28,25,0.045)]",
  },
  auth: {
    card:
      "w-full max-w-[450px] rounded-[22px] border border-[#c2c8c1]/60 bg-white p-[39px] shadow-[0_10px_30px_rgba(27,28,25,0.08)] max-[520px]:px-[23px] max-[520px]:py-[29px]",
    heading: "mt-[9px] mb-2 font-serif text-[34px] font-medium tracking-[-0.035em]",
    intro: "mb-[25px] leading-[1.6] text-[13px] text-muted",
    form: "grid gap-[15px]",
    label: "grid gap-[7px] text-[12px] font-semibold text-[#424843]",
    input:
      "h-[44px] w-full rounded-[12px] border border-[#c2c8c1] bg-white px-[12px] text-[13px] text-ink focus:border-[#496546] focus:shadow-[0_0_0_3px_rgba(73,101,70,0.13)] focus:outline-none",
    submit: "mt-[5px]",
    toggle: "mx-auto mt-[14px] block",
    note:
      "mt-6 text-center text-[10px] leading-[1.6] text-muted",
    setupParagraph: "mb-[25px] leading-[1.6] text-[13px] text-muted",
    setupList:
      "my-0 grid list-decimal gap-[11px] pl-5 text-[13px] leading-[1.55] text-[#424843]",
    code: "rounded bg-[#f5f3ee] px-1 py-[2px] text-[11px]",
    smallNote: "mt-6 text-left text-[10px] leading-[1.6] text-muted",
  },
  today: {
    intro:
      "flex items-center justify-between gap-[22px] px-[6px] pt-[2px] pb-[25px] max-[520px]:items-start max-[520px]:px-[2px] max-[520px]:pt-px max-[520px]:pb-[19px]",
    date:
      "mb-[5px] text-[12px] font-bold tracking-[0.08em] text-[#424843] uppercase max-[520px]:text-[11px]",
    heading:
      "mt-0 mb-2 font-serif text-[clamp(36px,5vw,52px)] font-medium leading-[1.08] tracking-[-0.04em] max-[520px]:text-[34px]",
    form:
      "rounded-[18px] border border-[#c2c8c1]/60 bg-white px-[29px] pt-[26px] pb-[25px] shadow-[0_3px_10px_rgba(27,28,25,0.055)] max-[520px]:px-[17px] max-[520px]:pt-[20px] max-[520px]:pb-[19px]",
    sectionHeading:
      "mb-[19px] flex items-start justify-between gap-[18px] max-[520px]:gap-[9px]",
    sectionTitle:
      "mb-[5px] mt-0 font-serif text-[21px] font-medium max-[520px]:text-[18px]",
    sectionCopy:
      "m-0 max-w-none text-[12px] leading-[1.5] text-muted max-[520px]:max-w-[240px] max-[520px]:text-[10px]",
    emotionGrid:
      "flex flex-wrap gap-[9px] max-[520px]:gap-2",
    emotion:
      "relative flex min-h-[49px] w-fit max-w-full cursor-pointer items-center gap-[10px] rounded-full border border-[#c2c8c1]/70 bg-white px-[16px] py-[10px] text-left text-[13px] text-[#424843] transition-[border-color,background,transform,box-shadow] duration-[140ms] hover:-translate-y-px hover:border-[var(--emotion-color)] hover:shadow-[0_3px_9px_rgba(27,28,25,0.06)] max-[520px]:min-h-[46px] max-[520px]:gap-2 max-[520px]:px-[12px] max-[520px]:py-2 max-[520px]:text-[12px]",
    emotionSelected:
      "border-[var(--emotion-color)] bg-[color-mix(in_srgb,var(--emotion-color)_12%,white)] font-semibold text-[#1b1c19]",
    emotionDot: "size-3 shrink-0 rounded-full bg-[var(--emotion-color)]",
    selectedCheck: "ml-auto text-[13px] text-[var(--emotion-color)]",
    emptyEmotions:
      "rounded-xl border border-dashed border-[#c2c8c1] p-6 text-center text-muted",
    emptyEmotionsCopy: "mb-3 text-[13px]",
    noteLabel:
      "relative mt-[23px] block border-t border-[#c2c8c1]/50 pt-[22px] text-[12px] font-semibold text-[#424843]",
    optional: "ml-[5px] text-[10px] font-normal text-muted",
    textarea:
      "mt-[9px] block min-h-[112px] w-full resize-y rounded-[12px] border border-[#c2c8c1] bg-white px-[13px] pt-[12px] pb-7 text-[13px] leading-[1.55] text-ink placeholder:text-[#727973] focus:border-[#496546] focus:shadow-[0_0_0_3px_rgba(73,101,70,0.13)] focus:outline-none",
    characterCount:
      "absolute right-[10px] bottom-[9px] text-[10px] font-normal text-muted",
    submitRow:
      "mt-[17px] flex items-center justify-between gap-[18px] max-[520px]:items-stretch max-[520px]:flex-col max-[520px]:gap-[10px]",
    privateCaption:
      "m-0 inline-flex items-center gap-[7px] text-[12px] text-[#424843] max-[520px]:text-[11px]",
    privacyIcon: "size-[15px] shrink-0 text-green",
    saveButton: "min-h-[48px] min-w-[190px] max-[520px]:w-full",
    selectionHint: "mt-3 text-right text-[10px] text-muted max-[520px]:text-center",
    savedSummary:
      "mt-[22px] grid gap-[12px] rounded-[16px] border border-[#c2c8c1]/50 bg-[#f5f3ee] px-[20px] py-[17px] max-[520px]:gap-[9px] max-[520px]:p-4",
    savedEmotionList: "flex flex-wrap gap-2",
    savedEmotion:
      "inline-flex items-center gap-[7px] rounded-full border border-[color-mix(in_srgb,var(--emotion-color)_70%,white)] bg-[color-mix(in_srgb,var(--emotion-color)_12%,white)] px-[10px] py-[7px] text-[11px] text-[#424843]",
    savedEmotionDot: "size-[9px] shrink-0 rounded-full bg-[var(--emotion-color)]",
    savedNote:
      "m-0 font-serif text-[15px] italic leading-[1.55] text-[#424843] max-[520px]:text-[14px]",
  },
  calendar: {
    headingRow:
      "mb-[19px] flex items-center justify-between gap-[22px] max-[520px]:items-end max-[520px]:gap-[9px]",
    title:
      "mt-[9px] mb-2 font-serif text-[clamp(32px,4.2vw,45px)] font-medium leading-[1.08] tracking-[-0.035em] max-[520px]:text-[29px]",
    yearControls:
      "flex shrink-0 items-center gap-[13px] font-serif text-[22px] text-green-dark max-[520px]:gap-[7px] max-[520px]:pb-[3px] max-[520px]:text-[18px]",
    roundControl:
      "grid size-[34px] cursor-pointer place-items-center rounded-full border border-line bg-white font-sans text-[22px] leading-none transition-[background,border-color] duration-[140ms] hover:enabled:border-[#727973] hover:enabled:bg-[#f5f3ee] disabled:cursor-not-allowed disabled:opacity-[0.58] max-[520px]:size-[29px] max-[520px]:text-[19px]",
    yearSummary:
      "mb-[17px] flex items-center gap-2 text-[12px] text-muted",
    summaryNumber: "font-serif text-[26px] text-green",
    status: "mb-3 text-[11px] text-muted",
    yearGrid:
      "grid grid-cols-4 gap-[14px] max-[1100px]:grid-cols-3 max-[760px]:grid-cols-2 max-[760px]:gap-[10px] max-[520px]:gap-2 max-[380px]:grid-cols-1",
    yearGridLoading: "opacity-[0.65]",
    monthCard:
      "min-w-0 rounded-[14px] border border-[#c2c8c1]/60 bg-white px-[13px] pt-4 pb-[13px] shadow-[0_3px_9px_rgba(27,28,25,0.045)] max-[760px]:px-[10px] max-[760px]:pt-[14px] max-[760px]:pb-[11px] max-[520px]:rounded-xl max-[520px]:px-2 max-[520px]:pt-3 max-[520px]:pb-[9px] max-[380px]:px-3 max-[380px]:pt-[13px] max-[380px]:pb-[10px]",
    monthTitle:
      "mb-[9px] ml-[2px] font-serif text-[15px] font-medium text-[#1b1c19] max-[520px]:mb-[6px] max-[520px]:text-[13px]",
    weekdays:
      "mb-[5px] text-[9px] text-muted max-[520px]:text-[8px]",
    weekday: "grid h-[18px] w-full place-items-center",
    miniCalendar:
      "grid grid-cols-[repeat(7,minmax(0,1fr))] justify-items-center gap-x-px gap-y-[3px] max-[520px]:gap-y-[2px]",
    miniDay:
      "grid size-[25px] cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-[10px] leading-none text-[#424843] transition-[border-color,transform] duration-[130ms] hover:scale-[1.08] hover:border-[#727973] max-[520px]:h-6 max-[520px]:w-[min(25px,100%)] max-[520px]:rounded-[7px] max-[520px]:text-[9px] max-[380px]:h-[27px] max-[380px]:w-[31px]",
    blankDay: "cursor-default",
    entryDay:
      "bg-[image:var(--entry-background)] font-bold text-[#1b1c19] text-shadow-[0_1px_2px_rgba(255,255,255,0.78)]",
    todayDay: "border-green",
    selectedDay: "outline-2 outline-green outline-offset-[1px]",
    detailCard:
      "mt-[18px] flex items-center justify-between gap-[22px] rounded-[14px] border border-[#c2c8c1]/60 bg-white px-[22px] py-[19px] shadow-[0_3px_9px_rgba(27,28,25,0.045)] max-[760px]:items-start max-[520px]:flex-col max-[520px]:gap-3 max-[520px]:p-4",
    detailTitle: "mb-0 mt-[7px] font-serif text-[18px] font-medium",
    detailContent:
      "grid justify-items-end gap-2 max-[520px]:justify-items-start",
    note:
      "m-0 max-w-[460px] whitespace-pre-wrap text-right text-[12px] text-muted max-[520px]:text-left",
    emptyDay: "m-0 text-[12px] text-muted",
    readOnly:
      "mt-[13px] text-center text-[10px] text-[#989c93]",
    legacyEmotion:
      "inline-flex items-center gap-[7px] rounded-full border border-[#c2c8c1]/60 bg-white px-[10px] py-[7px] text-[11px] text-[#424843]",
  },
  emotions: {
    addButton: "shrink-0 max-[520px]:mb-[14px] max-[520px]:w-full",
    addIcon: "text-[17px] font-normal leading-none",
    formCard:
      "my-[18px] grid gap-4 rounded-[17px] border border-[#c2c8c1]/60 bg-white p-[20px_22px] shadow-[0_3px_9px_rgba(27,28,25,0.045)]",
    formCardTitle: "mb-0 mt-[6px] font-serif text-[19px] font-medium",
    list: "grid gap-[9px] empty:hidden",
    setting:
      "flex min-h-[76px] items-center justify-between gap-4 rounded-[14px] border border-[#c2c8c1]/60 bg-white px-[17px] py-3 shadow-[0_3px_9px_rgba(27,28,25,0.045)] max-[520px]:min-h-[72px] max-[520px]:gap-[7px] max-[520px]:p-[10px]",
    archivedSetting: "opacity-70",
    settingMain: "flex min-w-0 items-center gap-[13px] max-[520px]:gap-2",
    colorPreview:
      "size-[40px] shrink-0 rounded-full border-4 border-[#f5f3ee] bg-[var(--emotion-color)] outline outline-1 outline-[#c2c8c1]/70",
    settingTitle:
      "mb-1 font-serif text-[15px] font-medium text-[#454e47] max-[520px]:text-[13px]",
    colorValue: "text-[9px] tracking-[0.04em] text-[#9da097]",
    settingActions: "flex shrink-0 gap-[7px] max-[520px]:gap-1",
    iconTextButton:
      "cursor-pointer rounded-full border border-[#c2c8c1] bg-white px-[12px] py-[8px] text-[11px] text-green-dark transition-[background,border-color] duration-[140ms] hover:enabled:border-[#727973] hover:enabled:bg-[#f5f3ee] disabled:cursor-not-allowed disabled:opacity-[0.58] max-[520px]:gap-1 max-[520px]:p-[6px] max-[520px]:text-[10px]",
    editForm:
      "grid w-full grid-cols-[minmax(130px,1fr)_100px_auto] items-end gap-3 max-[760px]:grid-cols-[minmax(0,1fr)_76px] max-[520px]:gap-2",
    settingEditForm:
      "grid w-full grid-cols-[minmax(110px,1fr)_90px_auto] items-end gap-3 max-[760px]:grid-cols-[minmax(0,1fr)_70px] max-[520px]:grid-cols-[minmax(0,1fr)_58px]",
    editInput:
      "mt-[6px] block h-[38px] w-full rounded-[12px] border border-[#c2c8c1] bg-white px-[10px] py-2 text-[12px] leading-[1.5] text-ink focus:border-[#496546] focus:shadow-[0_0_0_3px_rgba(73,101,70,0.12)] focus:outline-none",
    colorInput:
      "mt-[6px] block h-[38px] w-[52px] cursor-pointer rounded-lg border border-[#c2c8c1] bg-white p-[3px]",
    editActions:
      "flex items-center gap-3 max-[760px]:col-span-full max-[520px]:flex-wrap",
    archived:
      "mt-5 border-t border-[#e7e6df]",
    archivedSummary:
      "flex cursor-pointer items-center gap-2 px-[3px] py-[15px] text-[12px] text-[#747b73]",
    archivedCount:
      "grid size-[19px] min-w-[19px] place-items-center rounded-full bg-[#f0eee9] text-[10px] text-green-dark",
    emptyState:
      "rounded-[17px] border border-[#c2c8c1]/60 bg-white p-[22px] text-center text-[12px] text-muted shadow-[0_3px_9px_rgba(27,28,25,0.045)]",
    footnote:
      "mt-[13px] text-center text-[10px] text-[#989c93]",
  },
  profile: {
    card:
      "rounded-[18px] border border-[#c2c8c1]/60 bg-white p-[27px_29px] shadow-[0_3px_10px_rgba(27,28,25,0.055)] max-[520px]:p-[20px_17px]",
    cardTop:
      "flex items-center gap-[23px] border-b border-[#ecebe5] pb-6 max-[520px]:gap-[15px] max-[520px]:pb-[19px]",
    avatarWrap: "grid shrink-0 justify-items-center gap-[10px]",
    avatar:
      "grid size-[92px] place-items-center overflow-hidden rounded-full border-4 border-white bg-[#e9f4eb] font-serif text-[34px] text-green-dark shadow-[0_0_0_1px_#c2c8c1] object-cover max-[520px]:size-[76px] max-[520px]:text-[28px]",
    avatarUpload:
      "inline-flex cursor-pointer items-center gap-[5px] text-[10px] text-green-dark",
    avatarInput:
      "peer absolute size-px overflow-hidden [clip:rect(0,0,0,0)] [clip-path:inset(50%)]",
    avatarUploadIcon:
      "grid size-4 place-items-center rounded-full bg-[#f0eee9] text-[13px] peer-focus-visible:outline-3 peer-focus-visible:outline-[rgba(73,101,70,0.45)] peer-focus-visible:outline-offset-[3px]",
    identityHeading:
      "mb-[5px] mt-2 font-serif text-[22px] font-medium max-[520px]:text-[18px]",
    identityEmail:
      "m-0 text-[11px] text-muted max-[520px]:max-w-[190px] max-[520px]:overflow-hidden max-[520px]:text-ellipsis max-[520px]:text-[10px]",
    form: "grid gap-[18px] pt-[23px]",
    formLabel:
      "relative block text-[11px] font-semibold text-[#424843] [&>textarea]:mt-2 [&>textarea]:min-h-[84px] [&>textarea]:w-full [&>textarea]:resize-y [&>textarea]:rounded-[12px] [&>textarea]:border [&>textarea]:border-[#c2c8c1] [&>textarea]:bg-white [&>textarea]:px-[11px] [&>textarea]:pt-[10px] [&>textarea]:pb-6 [&>textarea]:text-[12px] [&>textarea]:leading-[1.5] [&>textarea]:text-ink [&>textarea]:placeholder:text-[#727973] [&>textarea]:focus:border-[#496546] [&>textarea]:focus:shadow-[0_0_0_3px_rgba(73,101,70,0.12)] [&>textarea]:focus:outline-none [&>div>input]:mt-0 [&>div>input]:block [&>div>input]:h-[42px] [&>div>input]:w-full [&>div>input]:rounded-[12px] [&>div>input]:border [&>div>input]:border-[#c2c8c1] [&>div>input]:bg-white [&>div>input]:px-[29px] [&>div>input]:py-[10px] [&>div>input]:text-[12px] [&>div>input]:text-ink [&>div>input]:focus:border-[#496546] [&>div>input]:focus:shadow-[0_0_0_3px_rgba(73,101,70,0.12)] [&>div>input]:focus:outline-none [&>small:not(.character-count)]:mt-[5px] [&>small:not(.character-count)]:block [&>small:not(.character-count)]:text-[9px] [&>small:not(.character-count)]:font-normal [&>small:not(.character-count)]:text-[#727973]",
    optional:
      "ml-[5px] text-[10px] font-normal text-muted",
    usernameInput: "relative mt-[9px]",
    usernamePrefix:
      "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[13px] font-normal leading-none text-[#8c938b]",
    characterCount:
      "absolute right-[10px] bottom-[9px] text-[10px] font-normal text-muted",
    saveButton: "min-w-[150px]",
    detailList:
      "mt-4 grid rounded-[15px] border border-[#c2c8c1]/60 bg-white",
    detailRow:
      "flex items-center justify-between gap-[15px] px-[18px] py-[14px] [&+div]:border-t [&+div]:border-[#ecebe5] max-[520px]:items-start max-[520px]:flex-col max-[520px]:gap-[5px] max-[520px]:px-[15px] max-[520px]:py-3",
    detailLabel: "text-[11px] text-[#858b83]",
    detailValue:
      "overflow-hidden text-ellipsis text-[11px] font-medium text-[#515a52]",
    footnote:
      "mt-[13px] text-center text-[10px] text-[#989c93]",
  },
} as const;
