<template>
	<view class="agreement-page">
		<scroll-view
			class="agreement-scroll"
			scroll-y
			:lower-threshold="20"
			@scrolltolower="onReachBottom"
		>
			<view class="agreement-content">
				<view class="agreement-title">{{ title }}</view>
				<view class="agreement-subtitle">更新日期：2026-02-03</view>
				<view class="agreement-text">{{ content }}</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
	import { ref } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'

	const type = ref('service')
	const title = ref('用户服务协议')
	const content = ref('')
	const canConfirm = ref(false)

	const serviceContent = `欢迎您使用“会议听悟”（以下简称“本产品”或“我们”）。为使用本产品的服务，您应当阅读并遵守本《用户服务协议》（以下简称“本协议”）。请您务必审慎阅读、充分理解各条款内容，特别是免除或者限制责任的条款、争议解决和法律适用条款。

一、协议的范围
1.1 本协议是您与本产品运营方之间就您使用本产品相关服务所订立的协议。
1.2 本协议内容包括协议正文以及我们可能不时发布的与本服务相关的规则、公告、提示等内容。

二、账号与使用规范
2.1 您应当按照页面提示提供真实、准确、完整的信息并及时更新。
2.2 您应妥善保管账号及密码/验证码等登录凭证。因您保管不善导致的损失由您自行承担。
2.3 您不得利用本产品从事任何违法违规活动，包括但不限于：发布或传播违法信息、侵犯他人权益、破坏网络安全、干扰产品正常运行等。

三、服务内容
3.1 本产品可能向您提供会议录音、音视频上传、语音转写、摘要生成、要点提取、思维导图生成、团队协作等功能。具体以实际提供为准。
3.2 您理解并同意，我们有权根据业务发展需要对服务内容进行调整或升级。

四、内容与知识产权
4.1 您上传/提交的音频、视频、文字、图片等内容（以下简称“用户内容”）应当合法合规，且您应保证对用户内容拥有合法权利或已取得必要授权。
4.2 除非法律法规另有规定或双方另有约定，您对用户内容享有相应权利。
4.3 为向您提供服务之目的（例如转写、分析、生成摘要/思维导图、故障排查、内容安全审核等），您同意我们在必要范围内处理用户内容。

五、费用与订阅（如适用）
5.1 本产品部分功能可能为收费服务，具体以页面展示为准。
5.2 如您使用收费服务，应按相应页面规则完成支付。

六、免责声明与责任限制
6.1 我们将尽力保障服务的安全性与稳定性，但受限于技术与网络环境，服务可能出现中断、延迟、数据传输失败等情况。
6.2 对于因不可抗力或非我们原因导致的服务中断或数据损失，我们在法律允许范围内不承担责任。
6.3 本产品输出内容（如转写/摘要/分析结果）可能存在误差，仅供参考，您应结合实际情况自行判断与核验。

七、协议的变更与终止
7.1 我们有权根据需要修改本协议并在产品内进行公告。
7.2 若您不同意修改后的协议，您应停止使用本产品服务；如您继续使用，则视为接受修改后的协议。

八、争议解决
8.1 本协议的订立、执行与解释及争议解决均适用中华人民共和国法律。
8.2 因本协议产生的争议，双方应友好协商解决；协商不成的，任一方可向运营方所在地有管辖权的人民法院提起诉讼。

如您对本协议有任何疑问，可通过产品内的反馈渠道与我们联系。`

	const privacyContent = `欢迎您使用“会议听悟”。我们高度重视您的个人信息保护。本《隐私政策》将帮助您了解我们如何收集、使用、存储、共享及保护您的个人信息。

一、我们收集的信息
1.1 账号信息：为实现登录与身份识别，我们可能收集您的手机号、微信账号相关标识（如小程序登录凭证）。
1.2 设备信息：为保障服务安全与稳定，我们可能收集设备型号、系统版本、网络类型、应用版本、日志信息等。
1.3 业务数据：您在使用服务时上传/生成的音视频、文本、会议记录、团队信息、附件等。
1.4 必要权限：在您授权后，我们可能使用麦克风（录音）、相册/存储（上传/保存文件）等权限。您可在系统设置中关闭授权，但可能影响部分功能使用。

二、我们如何使用信息
2.1 用于向您提供核心功能：登录、录音、上传、转写、摘要、协作与分享等。
2.2 用于保障安全：身份校验、反欺诈、风控、系统安全与故障排查。
2.3 用于产品改进：在符合法律法规前提下，我们可能对去标识化或匿名化的数据进行统计分析，以改进体验。

三、信息的存储
3.1 我们会在实现服务目的所必需的期限内保存您的个人信息，超出期限将删除或匿名化处理（法律法规另有规定的除外）。
3.2 信息存储地点：原则上在中国境内存储。

四、信息共享、转让与公开披露
4.1 我们不会向第三方出售您的个人信息。
4.2 为实现特定功能，我们可能与受托服务提供方共享必要信息（例如云存储、短信/消息服务、语音识别/转写能力提供方等），并要求其按照本政策与相关法律保护信息。
4.3 在法律法规要求或为保护用户/公众安全的情况下，我们可能依法披露相关信息。

五、您的权利
5.1 您可以访问、更正、删除您的个人信息。
5.2 您可以撤回授权同意，但撤回后可能无法继续使用相关功能。
5.3 您可以通过产品内反馈渠道联系我们处理您的请求。

六、我们如何保护信息
6.1 我们采用合理可行的安全措施（如加密、访问控制等）保护您的信息。
6.2 尽管如此，互联网环境并非百分之百安全，请您理解并注意保护自身信息安全。

七、未成年人保护
7.1 若您未满18周岁，请在监护人指导下阅读并同意本政策并使用本产品。

八、政策更新
8.1 我们可能适时更新本政策并在产品内提示。若您继续使用服务，表示您同意更新后的内容。

如您对本政策有任何疑问，可通过产品内“意见反馈”与我们联系。`

	const paidServiceContent = `欢迎您使用本产品的付费服务（以下简称“付费服务”）。在您购买或使用付费服务前，请您仔细阅读并充分理解本《付费服务协议》（以下简称“本协议”）。

一、协议适用范围
1.1 本协议适用于您在本产品内购买、开通、续费、使用与付费服务相关的一切行为。
1.2 如本协议与其他协议/规则不一致，以本协议与付费服务相关条款为准。

二、付费服务内容
2.1 付费服务可能包含会员权益、配额、增值能力等，具体以页面展示及实际开通内容为准。
2.2 我们可能根据产品迭代对付费服务内容进行调整，调整后的内容以页面展示为准。

三、价格、支付与开通
3.1 价格以您下单页面显示为准。
3.2 您应在确认订单信息无误后完成支付。支付成功后，权益将按照页面规则生效。

四、退款与取消（如适用）
4.1 由于数字化服务的即时性与可复制性，除法律法规另有规定或页面另有明确承诺外，付费服务一经开通通常不支持退款。
4.2 若出现重复扣费、系统异常等情况，您可通过产品内反馈渠道联系我们核实处理。

五、用户义务与限制
5.1 您不得利用付费服务从事违法违规活动。
5.2 您不得以任何形式转让、出租、出借付费权益或进行不当牟利行为。

六、免责声明与责任限制
6.1 我们将尽力保障服务稳定，但不对因网络、不可抗力等导致的服务中断承担超出法律允许范围的责任。

七、协议变更
7.1 我们有权根据需要对本协议进行更新，并在产品内提示。您继续使用付费服务即视为接受更新后的协议。

八、争议解决
8.1 本协议适用中华人民共和国法律。
8.2 因本协议产生的争议，双方应友好协商解决；协商不成的，任一方可向运营方所在地有管辖权的人民法院提起诉讼。`

	const onReachBottom = () => {
		canConfirm.value = true
	}

	const confirmRead = () => {
		if (type.value === 'service') {
			uni.setStorageSync('agreement_read_service', true)
		} else if (type.value === 'paid_service') {
			uni.setStorageSync('agreement_read_paid_service', true)
		} else {
			uni.setStorageSync('agreement_read_privacy', true)
		}
		uni.navigateBack()
	}

	onLoad((options) => {
		const t = (options && options.type) ? String(options.type) : 'service'
		type.value = t === 'privacy' ? 'privacy' : t === 'paid_service' ? 'paid_service' : 'service'
		canConfirm.value = false
		if (type.value === 'service') {
			title.value = '用户服务协议'
			content.value = serviceContent
		} else if (type.value === 'paid_service') {
			title.value = '付费服务协议'
			content.value = paidServiceContent
		} else {
			title.value = '隐私政策'
			content.value = privacyContent
		}
		uni.setNavigationBarTitle({
			title: title.value
		})
	})
</script>

<style>
	.agreement-page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		background: #ffffff;
	}

	.agreement-scroll {
		flex: 1;
		padding: 24rpx 30rpx;
		box-sizing: border-box;
	}

	.agreement-content {
		padding-bottom: 40rpx;
	}

	.agreement-title {
		font-size: 36rpx;
		font-weight: 800;
		color: #111827;
		text-align: center;
		margin-bottom: 10rpx;
	}

	.agreement-subtitle {
		font-size: 24rpx;
		color: #6b7280;
		text-align: center;
		margin-bottom: 24rpx;
	}

	.agreement-text {
		font-size: 28rpx;
		color: #111827;
		line-height: 44rpx;
		white-space: pre-wrap;
	}

	.agreement-footer {
		padding: 18rpx 30rpx calc(env(safe-area-inset-bottom) + 18rpx) 30rpx;
		border-top: 1px solid #f3f4f6;
		background: #ffffff;
	}

	.btn {
		width: 100%;
		border-radius: 999rpx;
		font-size: 30rpx;
		font-weight: 800;
		padding: 18rpx 28rpx;
		box-sizing: border-box;
	}

	.btn::after {
		border: none;
	}

	.btn-primary {
		background: #2563eb;
		color: #ffffff;
	}

	.btn-disabled {
		background: rgba(17, 24, 39, 0.12);
		color: rgba(17, 24, 39, 0.45);
	}

	.agreement-hint {
		margin-top: 12rpx;
		font-size: 24rpx;
		color: #9ca3af;
		text-align: center;
	}
</style>
