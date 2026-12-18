import { ref } from 'vue';

// 录入成功后自增，其它页面监听它刷新数据
export const shuaxinBanben = ref(0);

export function tongzhiShuaxin() {
    shuaxinBanben.value += 1;
}
