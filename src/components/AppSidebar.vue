<script setup>
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "@/stores/auth";
import {
  LayoutDashboard,
  Boxes,
  ArrowLeftRight,
  Wrench,
  ShieldCheck,
  TrendingDown,
  FileText,
  ClipboardList,
  Users,
  KeyRound,
  Settings,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  LogOut,
  Layers,
} from "lucide-vue-next";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

// Sidebar open / collapsed state
const isCollapsed = ref(false);

function toggleSidebar() {
  isCollapsed.value = !isCollapsed.value;
}

const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    to: { name: "dashboard" },
    permission: "view dashboard",
  },
  {
    name: "Asset Management",
    key: "assetManagement",
    icon: Boxes,
    children: [
      { 
        name: "Asset List", 
        to: { name: "AssetList" } ,
        permission: "view assets"
    
      },
      { name: "Add Asset", to: "#" ,
        to: { name: "add-assets" },
        permission: "create assets",

      },
      
      { 
        name: "Asset Categories", 
        to: { name: "AssetCategories" } ,
        permission: "view categories"
      },
      
    ],
    permission: "view assets",
  },
  {
    name: "Transactions",
    key: "transactions",
    icon: ArrowLeftRight,
    children: [
      { name: "Assign Asset", to: "#" },
      { name: "Transfer Asset", to: "#" },
      { name: "Return Asset", to: "#" },
    ],
  },
  {
    name: "Maintenance",
    icon: Wrench,
    to: "#",
  },
  
  {
    name: "Warranty",
    icon: ShieldCheck,
    to: "/warranty",
    permission: "view asset history",
  },

  {
    name: "Depreciation",
    icon: TrendingDown,
    to: "/depreciation",
    permission: "view asset history",
  },
  {
    name: "Reports",
    icon: FileText,
    to: { name: 'report-assets' },
  },
  {
    name: "Audit Trail",
    icon: ClipboardList,
    to: "#",
  },
  {
    name: "User Management",
    icon: Users,
    // to: "#",
    children: [
      {
        name: "Employee",
        to: { name: "EmployeeList" },
        permission: "view employees"
      },
      { 
        name: "Department", 
        to: { name: "DepartmentList" }, 
        permission: "view departments"
      },
      
    ],
  },
  {
    name: "User Permissions",
    icon: KeyRound,
    to: "/user-permissions",
    permission: "manage permissions",
  },
  {
    name: "Settings",
    key: "settings",
    icon: Settings,
    children: [
      { name: "Profile", to: "#" },
      { name: "Security", to: "#" },
      { name: "Notifications", to: "#" },
    ],
  },
];

function canViewMenuItem(item) {
  return !item.permission || auth.hasPermission(item.permission);
}

const visibleMenuItems = computed(() =>
  menuItems.reduce((visible, item) => {
    if (!canViewMenuItem(item)) return visible;

    if (!item.children) {
      visible.push(item);
      return visible;
    }

    const children = item.children.filter(canViewMenuItem);
    if (children.length) visible.push({ ...item, children });
    return visible;
  }, []),
);

// Collapsible sub-menu states
const openMenus = ref({
  settings: true,
});

function toggleMenu(key) {
  if (isCollapsed.value) {
    isCollapsed.value = false;
    openMenus.value[key] = true;
    return;
  }
  openMenus.value[key] = !openMenus.value[key];
}

// Active link verifications
function isItemActive(item) {
  if (!item.to || item.to === "#") return false;
  if (typeof item.to === "string") return route.path === item.to;
  return route.name === item.to.name;
}

function isGroupActive(item) {
  if (!item.children) return false;
  return item.children.some((child) => isItemActive(child));
}

// Auto-expand menu groups if a child route is currently active
watch(
  () => route.name,
  () => {
    menuItems.forEach((item) => {
      if (item.children && isGroupActive(item)) {
        openMenus.value[item.key] = true;
      }
    });
  },
  { immediate: true },
);

const userInitials = computed(() => {
  const name = auth.fullName || "Admin User";
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "A"
  );
});

function signOut() {
  auth.clear();
  router.replace({ name: "login" });
}
</script>

<template>
  <aside
    :class="[
      'flex flex-col bg-secondary text-slate-300 transition-all duration-300 ease-in-out lg:sticky lg:top-0 lg:h-screen select-none border-r border-slate-800/40',
      isCollapsed ? 'w-full lg:w-20' : 'w-full lg:w-72',
    ]"
  >
    <div
      :class="[
        'flex items-center border-b border-white/5 py-5 transition-all duration-300',
        isCollapsed ? 'justify-center px-2' : 'justify-between px-5',
      ]"
    >
      <div class="flex items-center gap-3 overflow-hidden">
        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-btn text-accent shadow-md shadow-blue-900/30"
        >
          <Layers class="w-6 h-6 stroke-[2.2]" />
        </div>
        <div v-show="!isCollapsed" class="leading-tight whitespace-nowrap">
          <div class="text-[15px] font-bold text-white tracking-wide">
            Asset MFI
          </div>
          <div class="text-xs text-muted font-normal mt-0.5">
            Asset Management System
          </div>
        </div>
      </div>
      <button
        type="button"
        @click="toggleSidebar"
        :class="[
          'text-muted hover:text-white transition-colors p-1 rounded-md hover:bg-white/5',
          isCollapsed ? 'mt-2' : '',
        ]"
        :aria-label="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      >
        <ArrowRight v-if="isCollapsed" class="w-4 h-4" />
        <ArrowLeft v-else class="w-4 h-4" />
      </button>
    </div>

    <!-- Navigation Items -->
    <nav
      class="flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-3.5 py-4 space-y-1 text-[13.5px]"
    >
      <template v-for="item in visibleMenuItems" :key="item.name">
        <div v-if="item.children">
          <button
            type="button"
            @click="toggleMenu(item.key)"
            :title="isCollapsed ? item.name : undefined"
            :class="[
              'w-full flex items-center rounded-lg transition-colors group',
              isCollapsed
                ? 'justify-center py-2.5 px-0'
                : 'justify-between px-3.5 py-2.5',
              isGroupActive(item)
                ? 'text-white font-medium bg-white/5'
                : 'text-slate-300 hover:bg-white/5 hover:text-white',
            ]"
          >
            <div class="flex items-center gap-3.5">
              <component :is="item.icon" class="w-[18px] h-[18px] shrink-0" />
              <span v-show="!isCollapsed" class="whitespace-nowrap">{{
                item.name
              }}</span>
            </div>
            <template v-if="!isCollapsed">
              <ChevronDown
                v-if="openMenus[item.key]"
                class="w-4 h-4 text-muted group-hover:text-white transition-transform"
              />
              <ChevronRight
                v-else
                class="w-4 h-4 text-muted group-hover:text-white transition-transform"
              />
            </template>
          </button>

          <div
            v-show="!isCollapsed && openMenus[item.key]"
            class="pl-10 pr-2 py-1 space-y-1"
          >
            <template v-for="sub in item.children" :key="sub.name">
              <a
                v-if="sub.to === '#'"
                href="#"
                @click.prevent
                class="flex items-center gap-2.5 py-2 text-[14px] text-muted hover:text-white transition-colors cursor-pointer"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-muted"></span>
                {{ sub.name }}
              </a>

              <RouterLink
                v-else
                :to="sub.to"
                :class="[
                  'flex items-center gap-2.5 py-2 text-[14px] text-xs transition-colors',
                  isItemActive(sub)
                    ? 'text-white font-semibold'
                    : 'text-muted hover:text-white',
                ]"
              >
                <span
                  :class="[
                    'w-1.5 h-1.5 rounded-full transition-colors',
                    isItemActive(sub) ? 'bg-btn' : 'bg-muted',
                  ]"
                ></span>
                {{ sub.name }}
              </RouterLink>
            </template>
          </div>
        </div>

        <!-- Single Navigation Item -->
        <template v-else>
          <a
            v-if="item.to === '#' || !item.to"
            href="#"
            @click.prevent
            :title="isCollapsed ? item.name : undefined"
            :class="[
              'flex items-center rounded-lg text-slate-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer',
              isCollapsed
                ? 'justify-center py-2.5 px-0'
                : 'gap-3.5 px-3.5 py-2.5',
            ]"
          >
            <component :is="item.icon" class="w-[18px] h-[18px] shrink-0" />
            <span v-show="!isCollapsed" class="whitespace-nowrap">{{
              item.name
            }}</span>
          </a>

          <RouterLink
            v-else
            :to="item.to"
            :title="isCollapsed ? item.name : undefined"
            :class="[
              'flex items-center rounded-lg transition-colors',
              isCollapsed
                ? 'justify-center py-2.5 px-0'
                : 'gap-3.5 px-3.5 py-2.5',
              isItemActive(item)
                ? 'bg-btn/20 text-blue-400 font-semibold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white',
            ]"
          >
            <component :is="item.icon" class="w-[18px] h-[18px] shrink-0" />
            <span v-show="!isCollapsed" class="whitespace-nowrap">{{
              item.name
            }}</span>
          </RouterLink>
        </template>
      </template>
    </nav>

    <!-- Bottom Profile & Logout -->
    <div
      :class="[
        'border-t border-white/5 py-4 transition-all duration-300',
        isCollapsed ? 'px-2 space-y-3' : 'px-5 space-y-4',
      ]"
    >
      <div
        :class="['flex items-center', isCollapsed ? 'justify-center' : 'gap-3']"
      >
        <div
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-btn text-sm font-bold text-accent"
          :title="isCollapsed ? auth.fullName || 'Admin User' : undefined"
        >
          {{ userInitials }}
        </div>
        <div
          v-show="!isCollapsed"
          class="leading-tight overflow-hidden whitespace-nowrap"
        >
          <div class="text-[14px] font-semibold text-white truncate">
            {{ auth.fullName || "Admin User" }}
          </div>
          <div class="text-xs text-muted mt-0.5">Admin</div>
        </div>
      </div>

      <button
        type="button"
        @click="signOut"
        :title="isCollapsed ? 'Logout' : undefined"
        :class="[
          'flex items-center text-sm font-medium text-rose-400 hover:text-rose-300 transition-colors pt-1',
          isCollapsed ? 'justify-center w-full' : 'gap-3 w-full',
        ]"
      >
        <LogOut class="w-[18px] h-[18px] shrink-0" />
        <span v-show="!isCollapsed">Logout</span>
      </button>
    </div>
  </aside>
</template>
