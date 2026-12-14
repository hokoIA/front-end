/**
 * Caminhos alinhados ao backend existente (sem prefixo /api onde o contrato não usa).
 * Query strings: passar via `searchParams` no http-client ou concatenar com segurança.
 */

export const endpoints = {
  auth: {
    register: () => "/api/register" as const,
    login: () => "/api/login" as const,
    verifyEmail: () => "/api/verify-email" as const,
    logout: () => "/api/logout" as const,
    profile: () => "/api/profile" as const,
    authStatus: () => "/api/auth-status" as const,
    inviteValidate: () => "/api/invites/validate" as const,
    inviteAccept: () => "/api/invites/accept" as const,
    avatar: () => "/api/avatar" as const,
    update: () => "/api/update" as const,
    deleteAccount: () => "/api/delete-account" as const,
  },
  billing: {
    plans: () => "/api/billing/plans" as const,
    me: () => "/api/billing/me" as const,
    checkout: () => "/api/billing/checkout" as const,
    confirmCheckout: () => "/api/billing/confirm-checkout" as const,
    portal: () => "/api/billing/portal" as const,
  },
  customer: {
    /** Lista de clientes com `integrations` — contrato usado pelo dashboard. */
    list: () => "/customer/list" as const,
    get: (idCustomer: string) => `/customer/get/${idCustomer}` as const,
    activation: (idCustomer: string) => `/customer/activation/${encodeURIComponent(idCustomer)}` as const,
    deleteActivation: (idCustomer: string) => `/customer/activation/${encodeURIComponent(idCustomer)}` as const,
    activationMaterials: (idCustomer: string) => `/customer/activation/${encodeURIComponent(idCustomer)}/materials` as const,
    activationMaterialCoverage: (idCustomer: string, idMaterial: string) =>
      `/customer/activation/${encodeURIComponent(idCustomer)}/materials/${encodeURIComponent(idMaterial)}/coverage` as const,
    activationRequirements: (idCustomer: string) => `/customer/activation/${encodeURIComponent(idCustomer)}/requirements` as const,
    activationEvaluation: (idCustomer: string) => `/customer/activation/${encodeURIComponent(idCustomer)}/evaluation` as const,
    activationEvaluations: (idCustomer: string) => `/customer/activation/${encodeURIComponent(idCustomer)}/evaluations` as const,
    activationAuthorize: (idCustomer: string, idEvaluation: string) =>
      `/customer/activation/${encodeURIComponent(idCustomer)}/evaluations/${encodeURIComponent(idEvaluation)}/authorize` as const,
    add: () => "/customer/add" as const,
    edit: (idCustomer: string) => `/customer/edit/${idCustomer}` as const,
    delete: (idCustomer: string) => `/customer/delete/${idCustomer}` as const,
    removePlatform: (idCustomer: string, platform: string) =>
      `/customer/remove/${idCustomer}/${platform}` as const,
    cache: () => "/customer/cache" as const,
  },
  meta: {
    pages: () => "/api/meta/pages" as const,
    connect: () => "/api/meta/connect" as const,
    status: () => "/api/meta/status" as const,
    adAccounts: () => "/api/meta/ad-accounts" as const,
    adsConnect: () => "/api/meta/ads/connect" as const,
    adsStatus: () => "/api/meta/ads/status" as const,
    adsInsights: () => "/api/meta/ads/insights" as const,
  },
  googleAnalytics: {
    properties: () => "/api/googleAnalytics/properties" as const,
    connect: () => "/api/googleAnalytics/connect" as const,
    status: () => "/api/googleAnalytics/status" as const,
  },
  googleAds: {
    accounts: () => "/api/googleAds/accounts" as const,
    connect: () => "/api/googleAds/connect" as const,
    status: () => "/api/googleAds/status" as const,
    insights: () => "/api/googleAds/insights" as const,
  },
  linkedin: {
    organizations: () => "/api/linkedin/organizations" as const,
    connect: () => "/api/linkedin/connect" as const,
    status: () => "/api/linkedin/status" as const,
  },
  youtube: {
    channels: () => "/api/youtube/channels" as const,
    connect: () => "/api/youtube/connect" as const,
    status: () => "/api/youtube/status" as const,
  },
  metrics: {
    reach: () => "/api/metrics/reach" as const,
    impressions: () => "/api/metrics/impressions" as const,
    followers: () => "/api/metrics/followers" as const,
    traffic: () => "/api/metrics/traffic" as const,
    searchVolume: () => "/api/metrics/search-volume" as const,
  },
  contents: {
    posts: () => "/api/contents/posts" as const,
  },
  analyze: {
    analyze: () => "/api/analyze" as const,
  },
  strategicExecutions: {
    start: (idCustomer: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/strategic-executions` as const,
    list: (idCustomer: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/strategic-executions` as const,
    detail: (idCustomer: string, idExecution: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/strategic-executions/${encodeURIComponent(idExecution)}` as const,
    decisionAccept: (idCustomer: string, idExecution: string, idDecision: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/strategic-executions/${encodeURIComponent(idExecution)}/decisions/${encodeURIComponent(idDecision)}/accept` as const,
    decisionReject: (idCustomer: string, idExecution: string, idDecision: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/strategic-executions/${encodeURIComponent(idExecution)}/decisions/${encodeURIComponent(idDecision)}/reject` as const,
  },
  strategicGoals: {
    list: (idCustomer: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/strategic-goals` as const,
    extend: (idCustomer: string, idGoal: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/strategic-goals/${encodeURIComponent(idGoal)}/extend` as const,
  },
  operationalCycles: {
    start: (idCustomer: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles/start` as const,
    current: (idCustomer: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles/current` as const,
    list: (idCustomer: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles` as const,
    detail: (idCustomer: string, idCycle: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles/${encodeURIComponent(idCycle)}` as const,
    retry: (idCustomer: string, idExecution: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-executions/${encodeURIComponent(idExecution)}/retry` as const,
    decisions: (idCustomer: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles/decisions` as const,
    decisionAccept: (idCustomer: string, idDecision: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles/decisions/${encodeURIComponent(idDecision)}/accept` as const,
    decisionDiscard: (idCustomer: string, idDecision: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles/decisions/${encodeURIComponent(idDecision)}` as const,
    learnings: (idCustomer: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles/learnings` as const,
    learning: (idCustomer: string, idLearning: string) =>
      `/api/v2/customers/${encodeURIComponent(idCustomer)}/operational-cycles/learnings/${encodeURIComponent(idLearning)}` as const,
  },
  agency: {
    attention: () => "/api/v2/agency/attention" as const,
  },
  documents: {
    store: () => "/documents/store" as const,
    list: () => "/documents/list" as const,
    details: () => "/documents/details" as const,
    delete: () => "/documents/delete" as const,
    deleteBatch: () => "/documents/delete/batch" as const,
  },
  goals: {
    list: () => "/api/goals" as const,
    one: (idGoal: string) => `/api/goals/${idGoal}` as const,
    actionsSuggestions: () => "/api/goals/actions/suggestions" as const,
    generateAnalysis: (idGoal: string) =>
      `/api/goals/${idGoal}/actions/generate-analysis` as const,
  },
  team: {
    members: () => "/api/team/members" as const,
    memberDisable: (idTeamMember: string) =>
      `/api/team/members/${idTeamMember}/disable` as const,
    memberRole: (idTeamMember: string) =>
      `/api/team/members/${idTeamMember}/role` as const,
    invites: () => "/api/team/invites" as const,
    inviteResend: (idInvite: string) =>
      `/api/team/invites/${idInvite}/resend` as const,
    inviteDelete: (idInvite: string) =>
      `/api/team/invites/${idInvite}` as const,
  },
  rbac: {
    me: () => "/api/rbac/me" as const,
  },
  kanban: {
    boardData: () => "/api/kanban/board-data" as const,
    team: () => "/api/kanban/team" as const,
    clients: () => "/api/kanban/clients" as const,
    clientProfile: (idCustomer: string) =>
      `/api/kanban/clients/${idCustomer}/profile` as const,
    clientPortalLink: (idCustomer: string) =>
      `/api/kanban/clients/${idCustomer}/portal-link` as const,
    externalCards: () => "/api/kanban/external/cards" as const,
    labels: () => "/api/kanban/labels" as const,
    label: (id: string) => `/api/kanban/labels/${id}` as const,
    columns: () => "/api/kanban/columns" as const,
    column: (id: string) => `/api/kanban/columns/${id}` as const,
    columnsReorder: () => "/api/kanban/columns/reorder" as const,
    cards: () => "/api/kanban/cards" as const,
    card: (id: string) => `/api/kanban/cards/${id}` as const,
    cardMove: (id: string) => `/api/kanban/cards/${id}/move` as const,
  },
} as const;

export function withQuery(
  path: string,
  params: Record<string, string | number | boolean | undefined | null>,
): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    search.set(k, String(v));
  }
  const q = search.toString();
  return q ? `${path}?${q}` : path;
}
