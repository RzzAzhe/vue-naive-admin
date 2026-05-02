<template>
  <AppPage>
    <n-card title="请假申请">
      <n-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="left"
        label-width="100"
        class="mx-auto max-w-2xl"
      >
        <n-form-item label="请假类型" path="type">
          <n-select
            v-model:value="formData.type"
            :options="leaveTypeOptions"
            placeholder="请选择请假类型"
          />
        </n-form-item>

        <n-form-item label="开始日期" path="startDate">
          <n-date-picker
            v-model:value="formData.startDate"
            type="date"
            placeholder="选择开始日期"
            :disabled-date="disabledDate"
          />
        </n-form-item>

        <n-form-item label="结束日期" path="endDate">
          <n-date-picker
            v-model:value="formData.endDate"
            type="date"
            placeholder="选择结束日期"
            :disabled-date="disabledEndDate"
          />
        </n-form-item>

        <n-form-item label="请假天数">
          <n-input-number
            v-model:value="formData.days"
            :min="1"
            :disabled="true"
            placeholder="自动计算"
          />
          <span class="ml-2 text-gray-500">天</span>
        </n-form-item>

        <n-form-item label="剩余假期">
          <n-alert type="info" :bordered="false" class="w-full">
            <span v-if="formData.type">
              {{ leaveTypeText }}剩余: <span class="text-primary font-bold">{{ currentLeaveBalance }}</span> 天
            </span>
            <span v-else>
              请先选择请假类型
            </span>
          </n-alert>
        </n-form-item>

        <n-form-item label="请假原因" path="reason">
          <n-input
            v-model:value="formData.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入请假原因"
          />
        </n-form-item>

        <n-form-item>
          <n-button type="primary" :loading="loading" @click="handleSubmit">
            提交申请
          </n-button>
          <n-button class="ml-4" @click="handleReset">
            重置
          </n-button>
        </n-form-item>
      </n-form>
    </n-card>
  </AppPage>
</template>

<script setup>
import dayjs from 'dayjs'
import { useMessage } from 'naive-ui'
import { computed, ref, watch } from 'vue'
import { useAttendanceStore } from '@/store'

const message = useMessage()
const attendanceStore = useAttendanceStore()
const formRef = ref(null)
const loading = ref(false)

const leaveTypeOptions = [
  { label: '年假', value: 'annual' },
  { label: '病假', value: 'sick' },
  { label: '事假', value: 'personal' },
]

const leaveTypeMap = {
  annual: '年假',
  sick: '病假',
  personal: '事假',
}

const formData = ref({
  type: null,
  startDate: null,
  endDate: null,
  days: 1,
  reason: '',
})

const rules = {
  type: [
    { required: true, message: '请选择请假类型', trigger: 'change' },
  ],
  startDate: [
    { required: true, message: '请选择开始日期', trigger: 'blur' },
  ],
  endDate: [
    { required: true, message: '请选择结束日期', trigger: 'blur' },
  ],
  reason: [
    { required: true, message: '请输入请假原因', trigger: 'blur' },
    { min: 5, message: '请假原因至少5个字符', trigger: 'blur' },
  ],
}

const currentLeaveBalance = computed(() => {
  if (!formData.value.type)
    return 0
  return attendanceStore.leaveBalance[formData.value.type]
})

const leaveTypeText = computed(() => {
  if (!formData.value.type)
    return ''
  return leaveTypeMap[formData.value.type]
})

function disabledDate(timestamp) {
  return dayjs(timestamp).isBefore(dayjs().startOf('day'))
}

function disabledEndDate(timestamp) {
  if (formData.value.startDate) {
    return dayjs(timestamp).isBefore(dayjs(formData.value.startDate).startOf('day'))
  }
  return disabledDate(timestamp)
}

watch(
  [() => formData.value.startDate, () => formData.value.endDate],
  ([startDate, endDate]) => {
    if (startDate && endDate) {
      const start = dayjs(startDate)
      const end = dayjs(endDate)
      formData.value.days = end.diff(start, 'day') + 1
    }
  },
)

async function handleSubmit() {
  try {
    await formRef.value?.validate()
    loading.value = true

    if (formData.value.days > currentLeaveBalance.value) {
      message.error(`${leaveTypeText.value}不足！剩余${currentLeaveBalance.value}天，申请${formData.value.days}天`)
      loading.value = false
      return
    }

    const result = attendanceStore.submitLeaveRequest({
      type: formData.value.type,
      startDate: dayjs(formData.value.startDate).format('YYYY-MM-DD'),
      endDate: dayjs(formData.value.endDate).format('YYYY-MM-DD'),
      reason: formData.value.reason,
    })

    if (result.success) {
      message.success(result.message)
      handleReset()
    }
    else {
      message.error(result.message)
    }
  }
  catch {
  }
  finally {
    loading.value = false
  }
}

function handleReset() {
  formData.value = {
    type: null,
    startDate: null,
    endDate: null,
    days: 1,
    reason: '',
  }
  formRef.value?.restoreValidation()
}
</script>
