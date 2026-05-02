<template>
  <AppPage>
    <n-card title="请假审批">
      <n-data-table
        :columns="columns"
        :data="pendingRequests"
        :bordered="false"
        :single-line="false"
      >
        <template #actions="{ row }">
          <n-space>
            <n-button
              type="primary"
              size="small"
              @click="showApproveModal(row, true)"
            >
              通过
            </n-button>
            <n-button
              type="error"
              size="small"
              @click="showApproveModal(row, false)"
            >
              驳回
            </n-button>
          </n-space>
        </template>
      </n-data-table>

      <n-empty v-if="pendingRequests.length === 0" description="暂无待审批的请假申请" />
    </n-card>

    <n-modal
      v-model:show="showModal"
      :mask-closable="false"
      preset="dialog"
      :title="isApproving ? '批准请假' : '驳回请假'"
      positive-text="确认"
      negative-text="取消"
      @positive-click="handleApprove"
      @negative-click="handleCancel"
    >
      <n-form :model="approveForm" label-placement="top">
        <n-card size="small" class="mb-4" title="请假详情">
          <n-descriptions label-placement="left" :column="1" bordered size="small">
            <n-descriptions-item label="请假人">
              {{ currentRequest?.applicant || '当前用户' }}
            </n-descriptions-item>
            <n-descriptions-item label="请假类型">
              {{ leaveTypeMap[currentRequest?.type] }}
            </n-descriptions-item>
            <n-descriptions-item label="开始日期">
              {{ currentRequest?.startDate }}
            </n-descriptions-item>
            <n-descriptions-item label="结束日期">
              {{ currentRequest?.endDate }}
            </n-descriptions-item>
            <n-descriptions-item label="请假天数">
              {{ currentRequest?.days }} 天
            </n-descriptions-item>
            <n-descriptions-item label="请假原因">
              {{ currentRequest?.reason }}
            </n-descriptions-item>
          </n-descriptions>
        </n-card>

        <n-form-item label="审批意见" required>
          <n-input
            v-model:value="approveForm.reason"
            type="textarea"
            :rows="3"
            :placeholder="isApproving ? '请输入批准意见（选填）' : '请输入驳回原因'"
          />
        </n-form-item>
      </n-form>
    </n-modal>
  </AppPage>
</template>

<script setup>
import { useMessage } from 'naive-ui'
import { computed, ref } from 'vue'
import { useAttendanceStore } from '@/store'

const message = useMessage()
const attendanceStore = useAttendanceStore()

const showModal = ref(false)
const currentRequest = ref(null)
const isApproving = ref(true)
const loading = ref(false)

const approveForm = ref({
  reason: '',
})

const leaveTypeMap = {
  annual: '年假',
  sick: '病假',
  personal: '事假',
}

const columns = [
  {
    title: '请假类型',
    key: 'type',
    width: 100,
    render(row) {
      return leaveTypeMap[row.type] || row.type
    },
  },
  {
    title: '开始日期',
    key: 'startDate',
    width: 120,
  },
  {
    title: '结束日期',
    key: 'endDate',
    width: 120,
  },
  {
    title: '天数',
    key: 'days',
    width: 80,
    render(row) {
      return `${row.days}天`
    },
  },
  {
    title: '请假原因',
    key: 'reason',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    title: '申请时间',
    key: 'createTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'actions',
    width: 160,
    fixed: 'right',
  },
]

const pendingRequests = computed(() => {
  return attendanceStore.pendingLeaveRequests.slice().sort((a, b) => b.id - a.id)
})

function showApproveModal(row, approve) {
  currentRequest.value = row
  isApproving.value = approve
  approveForm.value.reason = ''
  showModal.value = true
}

async function handleApprove() {
  if (!isApproving.value && !approveForm.value.reason.trim()) {
    message.warning('请输入驳回原因')
    return
  }

  loading.value = true

  try {
    const result = attendanceStore.approveLeaveRequest(
      currentRequest.value.id,
      approveForm.value.reason || (isApproving.value ? '同意' : '驳回'),
      isApproving.value,
    )

    if (result.success) {
      message.success(result.message)
      showModal.value = false
    }
    else {
      message.error(result.message)
    }
  }
  catch {
    message.error('操作失败，请重试')
  }
  finally {
    loading.value = false
  }
}

function handleCancel() {
  showModal.value = false
  approveForm.value.reason = ''
  currentRequest.value = null
}
</script>
