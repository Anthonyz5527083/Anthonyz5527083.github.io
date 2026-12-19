(()=>{"use strict";
const siteEN = document.documentElement.lang === 'en';
const localise = (zh, en) => siteEN ? en : zh;
const otherPage = siteEN ? (location.protocol==='file:' ? 'index.html' : './') : 'en.html';
function syncLanguageLinks(){
 document.querySelectorAll('a.locale').forEach(a=>a.setAttribute('href',otherPage+location.hash));
}
window.addEventListener('hashchange', syncLanguageLinks);
window.addEventListener('pageshow', syncLanguageLinks);
document.addEventListener('click', e=>{
 if(e.target.closest('a.locale')) syncLanguageLinks();
}, true);
syncLanguageLinks();

const {BoxGeometry,Vector3}=THREE;

const _tempNormal = new Vector3();

function getUv( faceDirVector, normal, uvAxis, projectionAxis, radius, sideLength ) {

	const totArcLength = 2 * Math.PI * radius / 4;

	// length of the planes between the arcs on each axis
	const centerLength = Math.max( sideLength - 2 * radius, 0 );
	const halfArc = Math.PI / 4;

	// Get the vector projected onto the Y plane
	_tempNormal.copy( normal );
	_tempNormal[ projectionAxis ] = 0;
	_tempNormal.normalize();

	// total amount of UV space alloted to a single arc
	const arcUvRatio = 0.5 * totArcLength / ( totArcLength + centerLength );

	// the distance along one arc the point is at
	const arcAngleRatio = 1.0 - ( _tempNormal.angleTo( faceDirVector ) / halfArc );

	if ( Math.sign( _tempNormal[ uvAxis ] ) === 1 ) {

		return arcAngleRatio * arcUvRatio;

	} else {

		// total amount of UV space alloted to the plane between the arcs
		const lenUv = centerLength / ( totArcLength + centerLength );
		return lenUv + arcUvRatio + arcUvRatio * ( 1.0 - arcAngleRatio );

	}

}

class RoundedBoxGeometry extends BoxGeometry {

	constructor( width = 1, height = 1, depth = 1, segments = 2, radius = 0.1 ) {

		// ensure segments is odd so we have a plane connecting the rounded corners
		segments = segments * 2 + 1;

		// ensure radius isn't bigger than shortest side
		radius = Math.min( width / 2, height / 2, depth / 2, radius );

		super( 1, 1, 1, segments, segments, segments );

		// if we just have one segment we're the same as a regular box
		if ( segments === 1 ) return;

		const geometry2 = this.toNonIndexed();

		this.index = null;
		this.attributes.position = geometry2.attributes.position;
		this.attributes.normal = geometry2.attributes.normal;
		this.attributes.uv = geometry2.attributes.uv;

		//

		const position = new Vector3();
		const normal = new Vector3();

		const box = new Vector3( width, height, depth ).divideScalar( 2 ).subScalar( radius );

		const positions = this.attributes.position.array;
		const normals = this.attributes.normal.array;
		const uvs = this.attributes.uv.array;

		const faceTris = positions.length / 6;
		const faceDirVector = new Vector3();
		const halfSegmentSize = 0.5 / segments;

		for ( let i = 0, j = 0; i < positions.length; i += 3, j += 2 ) {

			position.fromArray( positions, i );
			normal.copy( position );
			normal.x -= Math.sign( normal.x ) * halfSegmentSize;
			normal.y -= Math.sign( normal.y ) * halfSegmentSize;
			normal.z -= Math.sign( normal.z ) * halfSegmentSize;
			normal.normalize();

			positions[ i + 0 ] = box.x * Math.sign( position.x ) + normal.x * radius;
			positions[ i + 1 ] = box.y * Math.sign( position.y ) + normal.y * radius;
			positions[ i + 2 ] = box.z * Math.sign( position.z ) + normal.z * radius;

			normals[ i + 0 ] = normal.x;
			normals[ i + 1 ] = normal.y;
			normals[ i + 2 ] = normal.z;

			const side = Math.floor( i / faceTris );

			switch ( side ) {

				case 0: // right

					// generate UVs along Z then Y
					faceDirVector.set( 1, 0, 0 );
					uvs[ j + 0 ] = getUv( faceDirVector, normal, 'z', 'y', radius, depth );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'z', radius, height );
					break;

				case 1: // left

					// generate UVs along Z then Y
					faceDirVector.set( - 1, 0, 0 );
					uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'z', 'y', radius, depth );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'z', radius, height );
					break;

				case 2: // top

					// generate UVs along X then Z
					faceDirVector.set( 0, 1, 0 );
					uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'z', radius, width );
					uvs[ j + 1 ] = getUv( faceDirVector, normal, 'z', 'x', radius, depth );
					break;

				case 3: // bottom

					// generate UVs along X then Z
					faceDirVector.set( 0, - 1, 0 );
					uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'z', radius, width );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'z', 'x', radius, depth );
					break;

				case 4: // front

					// generate UVs along X then Y
					faceDirVector.set( 0, 0, 1 );
					uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'y', radius, width );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'x', radius, height );
					break;

				case 5: // back

					// generate UVs along X then Y
					faceDirVector.set( 0, 0, - 1 );
					uvs[ j + 0 ] = getUv( faceDirVector, normal, 'x', 'y', radius, width );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'x', radius, height );
					break;

			}

		}

	}

}



const {stills,landscapes,graphs,downloads,reading:readingZH,cover}={"stills":["assets/obj0.webp","assets/obj1.webp","assets/obj2.webp","assets/obj3.webp","assets/obj4.webp","assets/obj5.webp"],"landscapes":["assets/scene0.webp","assets/scene1.webp","assets/scene2.webp"],"graphs":["assets/full-game-server-arch.png","assets/ops-agent-evidence.svg","assets/full-valorant-breakdown.png","assets/full-postplant_Sunset_overview.png","assets/full-postplant_Lotus_overview.png"],"downloads":{"VCT执行层复盘.pdf":"files/VCT执行层复盘.pdf","无畏契约系统拆解.pdf":"files/无畏契约系统拆解.pdf","无畏契约系统拆解.xmind":"files/无畏契约系统拆解.xmind","杨雨霖-简历-合并.pdf":"files/杨雨霖-简历-合并.pdf","杨雨霖-简历-战斗策划.pdf":"files/杨雨霖-简历-战斗策划.pdf","杨雨霖-系统策划-2027届.pdf":"files/杨雨霖-系统策划-2027届.pdf","杨雨霖-技术策划-2027届.pdf":"files/杨雨霖-技术策划-2027届.pdf"},"reading":"\n\u003cblockquote>\n\u003cp>脑图 \u003ccode>无畏契约系统拆解.xmind\u003c/code> 的文字版。\u003c/p>\n\u003c/blockquote>\n\u003ch2 id=\"0-游戏定位\">0 游戏定位\u003c/h2>\n\u003cul>\n\u003cli>\u003cstrong>游戏名：无畏契约 Valorant\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>子类型：爆破战术 × 英雄射击\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>视角：FPS\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>核心体验：5v5 短 TTK 高压枪战 ＋\n局内经济与技能博弈\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>风格定位：经典爆破融合英雄技能，面向战术竞技与电竞\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>对标竞品：Counter-Strike 2 / CS:GO\u003c/strong>\u003c/li>\n\u003c/ul>\n\u003ch2 id=\"1-系统层级\">1 系统层级\u003c/h2>\n\u003cul>\n\u003cli>\u003cstrong>核心系统：射击手感 Gunplay\u003c/strong>\n\u003cul>\n\u003cli>射前（瞄准）\n\u003cul>\n\u003cli>瞄准方式\n\u003cul>\n\u003cli>腰射（默认射击方式，自带基准精度，可连发）\u003c/li>\n\u003cli>开镜 ADS\n\u003cul>\n\u003cli>狙击枪：必须开镜\u003c/li>\n\u003cli>步枪：变倍＋收束扩散＋降低射速\u003c/li>\n\u003cli>特例：Bulldog 开镜变三连发点射\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>准星系统\n\u003cul>\n\u003cli>可调参数：内外线长度 / 厚度 / 透明度 / 位移\u003c/li>\n\u003cli>动态误差显示：移动误差 / 开火误差\u003c/li>\n\u003cli>准星代码：导入导出与分享\u003c/li>\n\u003cli>设计意图：把精度反馈的呈现方式交给玩家\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>射中（判定与误差）\n\u003cul>\n\u003cli>判定方式：射线判定 hitscan（无下坠、无飞行时间）\u003c/li>\n\u003cli>射击误差系统\n\u003cul>\n\u003cli>状态误差：移动 / 跳跃中开火 → 误差激增\n\u003cul>\n\u003cli>衍生技巧：急停后立刻恢复精度\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>连发误差：前段弹道固定可压 → 后段左右随机\u003c/li>\n\u003cli>设计意图：否定移动扫射，强制站定点射的交战节奏\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>后坐力：随连发持续时间上升\u003c/li>\n\u003cli>射速：随枪械不同\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>射后（反馈与结算）\n\u003cul>\n\u003cli>命中反馈：击中音效＋受击视觉，克制不喧宾夺主\u003c/li>\n\u003cli>TTK：极短，爆头为主要击杀方式\u003c/li>\n\u003cli>伤害衰减：随距离分段（各枪不同 → 引用武器配置表）\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>武器操作\n\u003cul>\n\u003cli>换弹 / 切枪\u003c/li>\n\u003cli>技能释放与射击的衔接切换\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>核心系统：移动\u003c/strong>\n\u003cul>\n\u003cli>基础：移速偏慢、下蹲、跳跃\u003c/li>\n\u003cli>进阶：位移仅来自特工技能（非通用机制）\u003c/li>\n\u003cli>移动与射击耦合\n\u003cul>\n\u003cli>移动射击惩罚极大\u003c/li>\n\u003cli>急停：核心基础功\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>声音规则：跑步有脚步声，走路静音（机动性换信息隐蔽）\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>核心系统：生存判定\u003c/strong>\n\u003cul>\n\u003cli>血量：基础 100\u003c/li>\n\u003cli>护甲\n\u003cul>\n\u003cli>类型：轻甲 25 / 重甲 50 / 再生甲（受击后可回充）\u003c/li>\n\u003cli>机制：护甲吸收所受伤害的 66%，耗尽为止\u003c/li>\n\u003cli>有效生命上限：100 ＋ 重甲 ≈ 150\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>部位倍率：头部高倍率（多数枪爆头斩杀）＞ 身体 ＞ 腿部\u003c/li>\n\u003cli>回复与复活：仅来自特定特工技能（治疗 / 复活）\u003c/li>\n\u003cli>回合内死亡默认不复活 → 死亡代价极高\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>玩法模式系统\u003c/strong>\n\u003cul>\n\u003cli>主模式：爆破（竞技 / 非排位）\u003c/li>\n\u003cli>单局结构\n\u003cul>\n\u003cli>回合制：先取 13 分获胜\u003c/li>\n\u003cli>半场 12 回合换边，12:12 进入加时\u003c/li>\n\u003cli>单局时长约 30–40 分钟\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>副模式：死斗 / 团队死斗 / 尖峰冲刺（练枪与轻量入口）\u003c/li>\n\u003cli>赛事模式：Premier 五排联赛\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>地图关卡系统\u003c/strong>\n\u003cul>\n\u003cli>结构：双包点（A / B ＋中路）或三包点（A / B / C）\u003c/li>\n\u003cli>资源分布：包点、大招充能球\u003c/li>\n\u003cli>地图元素：可破坏物、门、绳索、传送门（部分地图）\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>角色 / 武器系统\u003c/strong>\n\u003cul>\n\u003cli>特工职业定位（4 类）\n\u003cul>\n\u003cli>决斗者：主动开枪位（位移、闪光）\u003c/li>\n\u003cli>先锋：破点手（信息、晕眩致盲）\u003c/li>\n\u003cli>控场（烟位）：切割战场（烟雾、减速）\u003c/li>\n\u003cli>哨卫：看家与断后（陷阱、治疗）\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>技能类型库\n\u003cul>\n\u003cli>位移 / 传送\u003c/li>\n\u003cli>闪光 / 晕眩 / 致盲\u003c/li>\n\u003cli>烟雾 / 墙体\u003c/li>\n\u003cli>伤害型 / 减速型\u003c/li>\n\u003cli>信息侦察\u003c/li>\n\u003cli>治疗 / 复活\u003c/li>\n\u003cli>特例：召唤武器（Chamber 免费枪）\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>武器\n\u003cul>\n\u003cli>类别：手枪 / 冲锋枪 / 霰弹枪 / 步枪 / 狙击枪 / 机枪 / 近战\u003c/li>\n\u003cli>无配件改装：武器性能完全标准化\u003c/li>\n\u003cli>全员同池：武器不设解锁，公平竞技前提\u003c/li>\n\u003cli>差异化维度：价格 / 射速 / 伤害 / 误差模型\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>养成系统（局外）\u003c/strong>\n\u003cul>\n\u003cli>账号等级\u003c/li>\n\u003cli>外观收集：皮肤 / 卡面 / 挂饰 / 喷漆\u003c/li>\n\u003cli>通行证（赛季制）\u003c/li>\n\u003cli>无数值养成：局外投入不改变局内强度\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>经济系统\u003c/strong>\n\u003cul>\n\u003cli>局内经济（回合间）\n\u003cul>\n\u003cli>收入：回合胜负奖励、击杀、下包、连败补偿\u003c/li>\n\u003cli>支出：买枪、买甲、买技能\u003c/li>\n\u003cli>决策：eco / 半起 / 全买（跨回合资源分配）\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>局外经济\n\u003cul>\n\u003cli>点券（付费）→ 皮肤 / 通行证\u003c/li>\n\u003cli>王国币（免费）→ 解锁特工、配饰\u003c/li>\n\u003cli>r 点 → 升级皮肤特效\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>匹配与排位\u003c/strong>\n\u003cul>\n\u003cli>段位结构：黑铁 → 赋能（最高段）\u003c/li>\n\u003cli>计分：赢加分 / 输扣分，幅度受局内表现与隐藏分调节\u003c/li>\n\u003cli>赛季：大赛季重置打定位赛，小赛季打一把定位\u003c/li>\n\u003cli>匹配逻辑：MMR 隐藏分\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>社交系统\u003c/strong>\n\u003cul>\n\u003cli>沟通：组队语音 / 局内语音 / 标点轮盘\u003c/li>\n\u003cli>关系：好友 / 战队\u003c/li>\n\u003cli>赛事社交：Premier 五排\u003c/li>\n\u003cli>回放系统\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>商业化系统\u003c/strong>\n\u003cul>\n\u003cli>形态：皮肤外观 / 通行证 / r 点\u003c/li>\n\u003cli>关键判断：cosmetic-only，付费不影响战力\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\n\u003ch2 id=\"2-成长验证循环\">2 成长验证循环\u003c/h2>\n\u003cul>\n\u003cli>\u003cstrong>循环定性：玩法挑战 → 解锁新特工 → 熟练度（养成）→\n段位验证\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>玩法挑战：竞技模式为主战场\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>对局获得：排位分 / 账号经验 / 通行证经验 /\n王国币\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>转换为：解锁特工、皮肤与特效、段位\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>熟练度沉淀：枪法 / 地图理解 / 经济决策 /\n团队配合\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>验证场景：排位段位 / 战绩数据 / 击杀回放\u003c/strong>\u003c/li>\n\u003cli>\u003cstrong>失败缓冲：死斗与靶场练枪、回放复盘、社区学习\u003c/strong>\u003c/li>\n\u003c/ul>\n\u003ch2 id=\"3-产出消耗\">3 产出消耗\u003c/h2>\n\u003cul>\n\u003cli>\u003cstrong>产出端\u003c/strong>\n\u003cul>\n\u003cli>对局结算：账号与通行证经验、王国币\u003c/li>\n\u003cli>每日 / 每周任务：经验加速\u003c/li>\n\u003cli>通行证等级：外观与货币奖励\u003c/li>\n\u003cli>限时活动：活动通行证形态\u003c/li>\n\u003cli>充值直购：点券；错过的皮肤等每日轮换商店\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>货币与材料\u003c/strong>\n\u003cul>\n\u003cli>免费货币：王国币\u003c/li>\n\u003cli>付费货币：点券\u003c/li>\n\u003cli>特殊代币：r 点\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>消耗端\u003c/strong>\n\u003cul>\n\u003cli>解锁：特工（王国币或点券）\u003c/li>\n\u003cli>外观：武器皮肤（点券）、皮肤特效升级（r 点）\u003c/li>\n\u003cli>配饰：卡面 / 挂饰 / 喷漆（王国币 / 通行证）\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>闭环检查\u003c/strong>\n\u003cul>\n\u003cli>通胀点：王国币后期溢出（特工集齐后消耗不足）\u003c/li>\n\u003cli>付费点：r 点几乎无免费产出（仅通行证与偶发活动赠送）\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\n\u003ch2 id=\"4-分析层规则--动机--回馈\">4 分析层：规则 × 动机 × 回馈\u003c/h2>\n\u003cul>\n\u003cli>\u003cstrong>规则：无畏契约是什么博弈\u003c/strong>\n\u003cul>\n\u003cli>定性：零和｜不完美信息｜同时＋序贯混合｜跨回合重复｜团队博弈\u003c/li>\n\u003cli>三层收益结构\n\u003cul>\n\u003cli>队间：零和\n\u003cul>\n\u003cli>唯一胜者，利对方必害己\u003c/li>\n\u003cli>信息策略：隐藏 / 伪装 / 反侦察\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>队内：混合动机博弈（大头共享、边际私有）\n\u003cul>\n\u003cli>主体：共同利益（五人共享胜负）\n\u003cul>\n\u003cli>报点、让经济、补道具因此成立\u003c/li>\n\u003cli>信息在队内是公共品\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>边际：私有收益（表现加分）\n\u003cul>\n\u003cli>作用：给个人贡献定价，抑制搭便车\u003c/li>\n\u003cli>作用：降低单排评分噪声，加速定位真实水平\u003c/li>\n\u003cli>代价：边角刷分（抢人头、保枪保战绩）\u003c/li>\n\u003cli>控制：胜负主导权重\u003c/li>\n\u003cli>控制：综合战斗评分，而非裸 KDA\u003c/li>\n\u003cli>控制：表现权重随段位递减\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>体验层：非零和\n\u003cul>\n\u003cli>胜负零和，体验正和\u003c/li>\n\u003cli>落差由回馈系统买单\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>成因链：规则如何制造博弈\n\u003cul>\n\u003cli>回合结构（半场 12 回合、先取 13 分）→ 跨回合重复博弈\n\u003cul>\n\u003cli>回合内：打点选择 ＝ 同时行动（混合策略）\u003c/li>\n\u003cli>回合内：对枪时机 ＝ 序贯行动（peek 博弈）\u003c/li>\n\u003cli>回合间：经济系统 ＝ 跨期资源分配\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>短 TTK ＋ 回合内不复活 → 死亡代价极高\n\u003cul>\n\u003cli>胜负前移到开枪之前：信息 / 站位 / 道具\u003c/li>\n\u003cli>信息成为硬通货 → 重战术与团队配合\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>动机：博弈结构服务哪类玩家（Bartle）\u003c/strong>\n\u003cul>\n\u003cli>杀手 / 成就型：排位系统 → 更高段位与更高水平对局\u003c/li>\n\u003cli>社交型：好友 / 组队语音 / 社区\u003c/li>\n\u003cli>探索型：道具 lineup 研究、新阵容与战术开发\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>回馈：验证闭环与断层\u003c/strong>\n\u003cul>\n\u003cli>正循环\n\u003cul>\n\u003cli>信息与战术配合 → 更高对枪胜率与更优站位\u003c/li>\n\u003cli>沉淀为熟练度＋团队意识\u003c/li>\n\u003cli>在段位系统中验证 → 循环闭合\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>断层风险：排位环境恶化\n\u003cul>\n\u003cli>行为：代练 / 炸鱼 / 拒绝沟通\n\u003cul>\n\u003cli>定性：对收益规则的理性反应，而非素质问题\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>后果：核心玩家与新手回馈断裂 → 留存风险\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\u003c/li>\n\u003cli>\u003cstrong>改进提案\u003c/strong>\n\u003cul>\n\u003cli>原则：想改行为，先改收益结构\u003c/li>\n\u003cli>不沟通：降低沟通成本、给沟通定价、静音玩家同池匹配\u003c/li>\n\u003cli>炸鱼：新号隐藏分快速收敛、匹配隔离\u003c/li>\n\u003c/ul>\u003c/li>\n\u003c/ul>\n  \r\n","cover":"assets/orbital.webp"};
const reading=siteEN ? `<blockquote><p>How the design of VALORANT links split-second decisions to long-term progression. The original mind map and its source files are in Chinese.</p></blockquote>
<h2>0. Game concept</h2>
<p>VALORANT combines five-a-side tactical shooting with character abilities. The short time to kill makes aim, information and positioning matter before a player fires. Compared with Counter-Strike, the choice of agents also changes how a team can enter a site, gather information and protect a flank.</p>
<h2>1. How the systems interact</h2>
<ul>
<li><strong>Before the shot.</strong> Hip fire is the default. Scopes change magnification and rifle handling. The Bulldog switches to bursts when aiming down sights. Adjustable crosshairs expose movement and firing error, and players can share the settings as a code.</li>
<li><strong>During the shot.</strong> Hitscan weapons resolve a shot immediately. Moving and jumping increase spread. Early recoil is easier to compensate for than a long spray. Together these rules reward stopping before firing and taking short bursts.</li>
<li><strong>After the shot.</strong> Sound and visual cues confirm hits. Damage varies with range and hit location. Reloading, switching weapons or returning from an ability creates a window in which a player cannot shoot.</li>
<li><strong>Movement and sound.</strong> Running gives away position. Walking trades speed for concealment. Crouching and jumping are universal, while special movement depends on the agent.</li>
<li><strong>Survival.</strong> Players start with 100 health. Light and heavy shields add 25 and 50 points respectively. Shields absorb roughly two thirds of incoming damage while they last. Regen shields can recharge. Healing and resurrection depend on particular abilities. Losing a teammate usually changes the rest of the round.</li>
<li><strong>Match structure.</strong> In regulation, teams switch sides after 12 rounds and play to 13 wins. A 12–12 tie triggers overtime in competitive play. Deathmatch, Team Deathmatch and Spike Rush offer shorter ways to practise. Premier offers organised team play.</li>
<li><strong>Maps.</strong> Two- and three-site layouts, middle lanes, ultimate orbs, doors, ropes, breakable objects and teleporters give teams different ways to control space and timing.</li>
<li><strong>Roles.</strong> Duelists initiate fights, initiators gather information and disrupt defenders, controllers block vision, and sentinels secure sites or flanks. Teams combine movement, smokes, walls, flashes, traps, damage, reconnaissance and healing.</li>
<li><strong>Weapons.</strong> Pistols, SMGs, shotguns, rifles, sniper rifles, machine guns and melee weapons share a standard set of stats. Price, rate of fire, damage and spread shape purchases. Some agents also summon weapons.</li>
<li><strong>Match economy.</strong> Round results, kills, plants and loss bonuses fund weapons, shields and abilities. Saving, buying selectively and buying together distribute resources across rounds.</li>
<li><strong>Beyond a match.</strong> Hidden matchmaking ratings, ranked results and placement matches help group players. Friends, team voice, pings and replays support coordination and learning. Account levels, cosmetics and the battle pass reward continued play without increasing weapon power.</li>
</ul>
<h2>2. Progression and feedback</h2>
<p>Competitive matches test aim, map knowledge, economy decisions and teamwork. Players earn rank changes, account and battle pass experience, and Kingdom Credits. Unlocking another agent changes what they can practise next. Ranked results, performance data and replays help test whether that practice worked.</p>
<p>After a loss, the range and deathmatch isolate mechanical skills. Reviewing footage with teammates can reveal a decision the scoreboard misses.</p>
<h2>3. Currency and spending</h2>
<ul><li><strong>Sources.</strong> Matches grant experience and Kingdom Credits. Daily and weekly tasks accelerate progress. Battle passes and events offer rewards. Players can purchase VALORANT Points.</li>
<li><strong>Uses.</strong> Players spend credits or points on agents, points on skins and passes, and Radianite Points on cosmetic upgrades. Cards, buddies and sprays also give players reasons to return to the store.</li>
<li><strong>Pressure points.</strong> Free currency loses some of its purpose once the roster is complete. Radianite has relatively few free sources. Both affect how appealing the next reward feels.</li></ul>
<h2>4. Rules, incentives and feedback</h2>
<p>Each round combines hidden information with simultaneous choices about sites and sequential choices about peeking. The short time to kill and limited revival make information, positioning and utility especially valuable. A purchase now can change the odds several rounds later.</p>
<p>Opponents compete for the same win. Teammates share that result but can earn different individual ratings. Calling out a position, buying a rifle for someone else or using utility to help an entry creates shared value. Individual credit can discourage free riding, yet it can also reward chasing kills or protecting a score by saving a weapon.</p>
<p>I would give the match result the most weight, recognise contributions beyond raw kill counts and reduce the influence of individual statistics at higher ranks. This matters to players who care about rank, players who want to cooperate with friends and players who experiment with new lineups and team compositions.</p>
<p>When teamwork improves positions and duels, ranked results can reinforce useful habits. Boosting, smurfing and silence break that connection. To test alternatives, I would lower the cost of sharing information, experiment with matching players by communication preferences and help new accounts reach an appropriate skill bracket faster.</p>
` : readingZH;
const graduateCV="Yulin_Yang_Graduate_Software_Engineer_HK.pdf";
downloads[graduateCV]="files/"+graduateCV;
for (const name of Object.keys(downloads)) {
  if ((name===graduateCV || name.startsWith("杨雨霖-")) && name.endsWith(".pdf")) downloads[name]+="?v=20261219-k8s2014";
}
if(siteEN) graphs[0]="assets/game-server-en.svg";
if(siteEN) graphs[1]="assets/ops-agent-evidence-en.svg";


// machines.js
// Hand-built equipment for the three disciplines. Y is up. Each module can travel independently.
const T=THREE, pi=Math.PI, paper=0xeaf1f8, shell=0xc4d1de, bright=0xf5f6f4, steel=0x8094aa, alloy=0x4b617a, carbon=0x203147, dark=0x0c1827, rubber=0x354760, lemon=0xff7037, amber=0xee5925, light=0xff9a5e;
const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
const materials=new Map(),geos=new Map(),prints=new Map();
function geo(id,build){if(!geos.has(id))geos.set(id,build());return geos.get(id)}
function mat(c){
 if(typeof c==='object')return c;
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.52, metalness:c===steel||c===alloy?.4:.095}));
 return materials.get(c)
}
function mesh(parent,geometry,c,x,y,z){
 let m=new T.Mesh(geometry,mat(c));m.position.set(x,y,z);parent.add(m);m.castShadow=m.receiveShadow=true;return m
}
const cube=geo('cube',()=>new T.BoxGeometry());
function block(g,c,x,y,z,w,h,d,r=0){
 if(!r){let m=mesh(g,cube,c,x,y,z);m.scale.set(w,h,d);return m}
 return mesh(g,geo([w,h,d,r].join('|'),()=>new RoundedBoxGeometry(w,h,d,r>.09?3:1,r)),c,x,y,z)
}
function disc(g,c,x,y,z,r,h,axis='z',n=36){
 let m=mesh(g,geo('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,x,y,z);m.scale.set(r,h,r);
 if(axis==='z')m.rotation.x=pi/2;if(axis==='x')m.rotation.z=pi/2;return m
}
function rim(g,c,x,y,z,r,t,axis='z'){
 let m=mesh(g,geo('o'+r+'/'+t,()=>new T.TorusGeometry(r,t,8,48)),c,x,y,z);
 if(axis==='y')m.rotation.x=pi/2;if(axis==='x')m.rotation.y=pi/2;return m
}
function pipe(g,c,points,r){
 let path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 return mesh(g,new T.TubeGeometry(path,Math.max(28,points.length*6),r,10,false),c,0,0,0)
}
function ink(key,w,h,draw,lit=false){
 if(prints.has(key))return prints.get(key);
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 let m=new (lit?T.MeshBasicMaterial:T.MeshStandardMaterial)({map:tex,transparent:true,depthWrite:false});
 prints.set(key,m);return m
}
function decal(g,m,x,y,z,w,h,face='front'){
 let p=mesh(g,geo('quad',()=>new T.PlaneGeometry()),m,x,y,z);p.scale.set(w,h,1);p.castShadow=false;p.receiveShadow=false;
 if(face==='top')p.rotation.x=-pi/2;
 if(face==='right')p.rotation.y=pi/2;
 if(face==='left')p.rotation.y=-pi/2;
 if(face==='back')p.rotation.y=pi;
 return p
}
function label(g,str,x,y,z,w,h,fill='#141a20',face='front'){
 let m=ink(str+fill,640,144,(ctx,W,H)=>{ctx.font='1000 124px "Arial Black",Arial,sans-serif';ctx.fillStyle=fill;ctx.textBaseline='middle';ctx.textAlign='center';ctx.scale(605/ctx.measureText(str).width,1.22);ctx.fillText(str,W/2/ctx.getTransform().a,H*.44)});
 return decal(g,m,x,y,z,w,h,face)
}
function hatch(g,x,y,z,w,h,face){
 const p=ink('hatch',768,100,ctx=>{ctx.fillStyle='#171b20';for(let i=0;i<10;i++){ctx.beginPath();let a=i*80;ctx.moveTo(a,100);ctx.lineTo(a+42,0);ctx.lineTo(a+82,0);ctx.lineTo(a+40,100);ctx.fill()}});
 decal(g,p,x,y,z,w,h,face)
}
function bolt(g,x,y,z,axis='z',size=.04){
 disc(g,alloy,x,y,z,size,.014,axis,12);disc(g,dark,x,y,z,size*.48,.019,axis,6)
}
function grille(g,x,y,z,w,h,face='front',n=16){
 const t=ink('grill'+n,n*32,224,(ctx,W,H)=>{for(let i=0;i<n;i++){
 let x=i*32+5;ctx.fillStyle='#a5adb5';ctx.fillRect(x,5,19,H-5);ctx.fillStyle='#181d24';ctx.fillRect(x,0,19,H-7);ctx.fillStyle='#070c10';ctx.fillRect(x,0,5,H-7)}});
 return decal(g,t,x,y,z,w,h,face)
}
function lcd(g,x,y,z,w,h,txt){
 const p=ink('lcd'+txt,512,128,(ctx,W,H)=>{
 ctx.fillStyle='#11171a';ctx.fillRect(0,0,W,H);ctx.font='bold 78px Consolas,monospace';ctx.fillStyle='#ffab72';ctx.fillText(txt,24,92);
 for(let i=0;i<7;i++){ctx.fillStyle=i<5?'#ff8549':'#414549';ctx.fillRect(365+17*i,89-8*i,11,12+8*i)}
 },true);
 decal(g,p,x,y,z,w,h)
}
function fan(g,x,y,z,r,face='right'){
 const a=group(g,x,y,z);if(face==='right')a.rotation.y=pi/2;if(face==='back')a.rotation.y=pi;
 disc(a,dark,0,0,.006,r,.026);rim(a,alloy,0,0,.027,r,.018);
 for(let i=0;i<11;i++){
 let b=group(a);b.rotation.z=pi*2*i/11;let blade=block(b,rubber,.12*r,.52*r,.028,.32*r,.72*r,.02,.008);blade.rotation.z=.35}
 for(let i=2;i<=7;i++)rim(a,carbon,0,0,.046,r*i/7,.009);
 for(let i=0;i<3;i++)block(a,alloy,0,0,.049,.021,r*1.97,.024).rotation.z=pi*i/3;
 disc(a,carbon,0,0,.062,r*.29,.046);disc(a,lemon,0,0,.087,r*.15,.01,'z',6);
}
function joint(g,x,y,z,r=.1){
 disc(g,dark,x,y,z,r*1.35,.04,'x',8);disc(g,steel,x+.045,y,z,r,.1,'x',8);disc(g,rubber,x+.1,y,z,r*.84,.1,'x')
}
function stackParts(base){return [group(base),group(base),group(base)]}
function buildServer(base){
 const parts=stackParts(base);
 for(let i=0;i<3;i++){
 const a=parts[i];a.position.y=(1-i)*1.01;
 // Structural shell with recessed backplane and shock-mounted corners.
 block(a,carbon,0,-.008,0,4.12,.985,3.04,.095);
 block(a,shell,0,.02,0,4.27,.863,3.13,.075);
 block(a,paper,0,.364,0,4.29,.173,3.16,.047);
 block(a,steel,0,-.395,0,4.25,.082,3.10,.026);
 block(a,carbon,0,-.003,1.549,3.9,.784,.13,.045);
 block(a,rubber,0,.005,1.614,3.56,.688,.035,.028);
 for(let s of [-1,1]){
   for(let t of [-1,1]){
    block(a,alloy,2.057*s,-.008,1.375*t,.31,.979,.501,.058);
    block(a,i===1?lemon:paper,2.08*s,.008,1.414*t,.32,.824,.45,.049);
    block(a,steel,2.08*s,-.217,1.419*t,.33,.055,.455,.009)
   }
   block(a,paper,s*1.896,.008,1.641,.308,.807,.148,.032);
   bolt(a,s*1.896,.313,1.721);bolt(a,s*1.896,-.294,1.721);
   block(a,carbon,s*1.902,.01,1.736,.218,.401,.064,.031);
   block(a,i===1?bright:lemon,s*1.902,.01,1.799,.153,.303,.118,.039);
   if(s===1)for(let j=-1;j<2;j++)fan(a,j*1.17,0,-1.57,.318,'back');
   for(let k=0;k<2;k++)grille(a,-2.143,.013,k*1.07-.54,1,.55,'left',14);
 }
 // Hot-swap bays, number plates and indicator strip.
 if(i!==0){
 for(let k=0;k<6;k++){
  const x=-1.448+k*.45;
  block(a,dark,x,0,1.647,.409,.603,.091,.025);
  block(a,i===2?steel:shell,x,.003,1.703,.383,.552,.078,.025);
  grille(a,x,.053,1.747,.298,.258,'front',7);
  block(a,carbon,x,-.17,1.745,.294,.077,.026,.008);
  block(a,k===i?bright:lemon,x+.07,-.171,1.763,.111,.024,.013);
  block(a,k===4&&i===1?lemon:alloy,x,.234,1.747,.248,.027,.013)
 }
 block(a,carbon,1.233,0,1.657,.885,.595,.106,.037);
 for(let k of [-1,1])for(let j of [-1,1]){let x=1.244+.194*k,y=.128*j;
  block(a,steel,x,y,1.728,.338,.222,.042,.01);block(a,dark,x,y,1.755,.279,.166,.028);
  for(let n=0;n<6;n++)block(a,amber,x-.095+n*.038,y-.053,1.771,.013,.045,.006)
 }
 }else{
  block(a,paper,-.54,0,1.671,2.344,.59,.096,.026);
  label(a,'NODE  //  01',-1.054,.064,1.724,.97,.208);
  hatch(a,-1.25,-.146,1.724,.563,.067);
  grille(a,.01,0,1.724,.942,.364,'front',18);
  block(a,carbon,1.18,0,1.67,1.02,.58,.078,.03);
  lcd(a,1.178,.056,1.719,.936,.29,'20 HZ');
  for(let j=0;j<6;j++)block(a,j<4?lemon:alloy,.838+j*.137,-.155,1.72,.088,.035,.02);
 }
 for(let j=0;j<2;j++){joint(a,2.143,.017,.92-j*.362,.129)}
 if(i===1){fan(a,2.143,.013,-.053,.34);fan(a,2.143,.013,-.813,.34)}
 else {grille(a,2.143,.046,-.376,1.492,.37,'right',25);block(a,steel,2.14,-.242,-.36,.02,.063,1.51)}
 // top plate with ceramic inlays
 block(a,alloy,0,.451,0,3.734,.022,2.723,.012);
 block(a,i===1?lemon:paper,0,.473,0,3.676,.036,2.664,.016);
 for(let s of [-1,1])for(let t of [-1,1])bolt(a,1.725*s,.495,1.215*t,'y',.049);
 if(i===0){
  label(a,'01',-.832,.503,.014,1.566,1.652,'#242b30','top');
  label(a,'YY    /    SYSTEMS',-.823,.505,1.029,1.47,.154,'#252b30','top');
  block(a,lemon,.353,.502,0,.216,.019,2.64);
  hatch(a,.354,.514,.775,.211,.889,'top');
  for(let j=0;j<3;j++)grille(a,1.118,.503,-.686+.7*j,.984,.55,'top',14);
 }else{
  label(a,i===1?'ROOM':'SIM',0,.507,0,2.6,.888,'#242b30','top');
 }
 }
 // Service loops are re-shaped when the steel trays slide apart.
 for(let side of [-1,1]){
  for(let s of [-1,1]){
   block(parts[2],carbon,1.76*side,-.556,1.22*s,.56,.17,.511,.045);
   block(parts[2],steel,1.76*side,-.52,1.22*s,.574,.047,.531,.01);
   block(parts[0],steel,side*2.048,.52,.901*s,.238,.169,.232,.032);
  }
  pipe(parts[0],lemon,[[-.0,.53,-.905],[0,.66,-.9],[0,.721,-.81],[0,.725,-.44],[0,.725,.44],[0,.721,.81],[0,.66,.9],[0,.53,.905]],.081).position.x=side*2.048;
 }
 return parts
}

function monitorTexture(){
 return ink('scope',820,540,(c,w,h)=>{
 c.fillStyle='#18242c';c.fillRect(0,0,w,h);
 c.strokeStyle='#344147';c.lineWidth=1;
 for(let j=0;j<w;j+=27){c.beginPath();c.moveTo(j,0);c.lineTo(j,h);c.stroke();c.beginPath();c.moveTo(0,j);c.lineTo(w,j);c.stroke()}
 c.fillStyle='#ff8549';c.fillRect(37,34,20,20);c.fillStyle='#f4f5f2';c.font='bold 25px Consolas,monospace';c.fillText('VCT   /   ROUND REVIEW',72,52);
 c.font='bold 90px Arial';c.fillText('109',35,170);c.font='bold 22px Consolas';c.fillText('ROUNDS',42,205);
 const b=[8,21,31,42,23,56,69,78,27,43,97,85,63,40,45,52,35,23];
 b.forEach((v,i)=>{c.fillStyle=i<10?'#ff8549':'#81969e';c.fillRect(42+i*11,406-v,7,v)});
 c.strokeStyle='#8fa2af';c.lineWidth=2;c.beginPath();c.moveTo(35,450);c.lineTo(778,450);c.stroke();
 c.beginPath();c.moveTo(271,60);c.lineTo(271,420);c.stroke();
 c.lineWidth=3;c.fillStyle='#38474e';
 c.beginPath();for(let p of [[339,285],[448,177],[411,138],[479,74],[581,177],[666,93],[747,174],[632,290],[684,345],[595,426],[510,342],[469,383],[429,343],[476,294],[405,224]])c.lineTo(...p);
 c.closePath();c.fill();c.stroke();
 for(let p of [[543,249,91],[543,249,154]]){c.strokeStyle='#718088';c.beginPath();c.arc(...p,0,2*pi);c.stroke()}
 const path=[[445,281],[454,213],[492,187],[545,217],[553,264],[622,311],[644,278]];
 c.strokeStyle='#ff8549';c.beginPath();for(let p of path)c.lineTo(...p);c.stroke();
 path.forEach((p,i)=>{c.fillStyle=i%2?'white':'#ff8549';c.beginPath();c.arc(...p,10,0,2*pi);c.fill()});
 c.fillStyle='#ff8549';c.fillRect(35,449,382,5);c.fillRect(400,441,20,20);
 c.font='bold 23px Consolas';c.fillText('▶   REPLAY   /   06 MAPS',38,501);
 for(let i=0;i<35;i++)c.fillRect(435+10*i,485,4,15);
 },true)
}
function knob(a,x,y,z,r,c){
 disc(a,dark,x,y,z,r*1.16,.076);disc(a,alloy,x,y,z+.09,r,.155);disc(a,c,x,y,z+.171,r*.91,.036);
 block(a,c===carbon?lemon:carbon,x,y+r*.56,z+.191,r*.11,r*.58,.01)
}
function buildReplay(base){
 const parts=stackParts(base),[a,b,d]=parts;
 block(a,carbon,0,.357,0,4.49,2.899,1.83,.24);
 block(a,paper,0,.41,.29,4.57,2.814,1.528,.211);
 block(a,carbon,-.383,.416,1.059,3.44,2.415,.157,.064);
 block(a,alloy,-.383,.416,1.126,3.291,2.248,.074,.037);
 decal(a,monitorTexture(),-.382,.416,1.17,3.18,2.13);
 label(a,'02',1.757,1.342,1.068,.483,.328);
 knob(a,1.761,.697,1.113,.263,lemon);
 for(let j=0;j<3;j++)block(a,j===0?lemon:carbon,1.749,.131-.227*j,1.093,.461,.153,.121,.03);
 grille(a,1.752,-.619,1.064,.479,.186,'front',10);
 for(let s of [-1,1]){
  for(let t of [-1,1])bolt(a,2.126*s,.407+t*1.222,1.054);
  block(a,alloy,1.225*s,1.859,-.075,.366,.173,.459,.051);
  fan(a,s*.712,.503,-.929,.62,'back')
 }
 pipe(a,lemon,[[-1.223,1.87,-.082],[-1.218,2.168,-.082],[-1.091,2.258,-.082],[-.7,2.27,-.082],[.7,2.27,-.082],[1.091,2.258,-.082],[1.218,2.168,-.082],[1.223,1.87,-.082]],.103);
 grille(a,2.297,.935,.302,.974,.81,'right',14);
 label(a,'ANALYSIS',2.299,-.105,.292,1.063,.242,'#262c30','right');hatch(a,2.299,-.458,.292,1.062,.13,'right');
 block(b,carbon,0,-1.131,.022,4.09,.318,1.691,.089);block(b,lemon,0,-1.187,.273,4.344,.156,1.569,.041);
 block(d,alloy,0,-1.693,.369,4.446,.832,2.9,.137);block(d,paper,0,-1.644,.437,4.59,.664,2.964,.119);
 block(d,carbon,0,-1.636,1.922,4.296,.384,.049,.022);
 for(let i=0;i<12;i++){
  block(d,i===4?lemon:shell,-1.934+i*.239,-1.634,1.986,.198,.242,.122,.026);
  block(d,i===4?lemon:rubber,-1.926+i*.241,-1.293,1.545,.201,.084,.388,.027)
 }
 knob(d,1.761,-1.631,1.963,.232,lemon);grille(d,1.123,-1.64,1.959,.527,.222,'front',9);
 for(let s of [-1,1])block(d,carbon,s*1.69,-2.183,.264,.657,.208,2.313,.074);
 return parts
}
function buildPad(base){
 const parts=stackParts(base),[a,b,d]=parts;
 // Three layers of a handheld input deck. Local Z points toward the viewer.
 for(let s of [-1,1]){
  block(d,carbon,2.086*s,-.276,-.52,1.422,3.557,1.168,.526).rotation.z=.151*s;
  block(d,lemon,2.05*s,1.263,-.421,1.145,.651,.944,.198);
  block(b,alloy,2.039*s,-.133,.154,1.549,3.234,.427,.21).rotation.z=.124*s;
 }
 block(d,carbon,0,.397,-.512,5.359,2.208,1.023,.322);
 block(b,lemon,0,.299,.163,5.509,2.498,.336,.144);
 block(b,carbon,0,.405,.348,3.409,1.863,.063,.022);
 const pcb=ink('PCB',718,366,(c,w,h)=>{
  c.fillStyle='#233238';c.fillRect(0,0,w,h);
  c.lineWidth=4;
  for(let i=0;i<11;i++){
   const y=32+i*28;
   c.strokeStyle=i===2||i===7?'#ff8549':'#799399';
   c.beginPath();c.moveTo(20,y);c.lineTo(130+(5-i)*9,y);c.lineTo(187+(5-i)*9,y+(5-i)*14);c.lineTo(540+(5-i)*12,y+(5-i)*14);c.lineTo(595+(5-i)*7,y);c.lineTo(680,y);c.stroke();
   c.fillStyle='#bdc9c9';c.fillRect(8,y-6,26,13);c.fillRect(672,y-6,26,13)
  }
 });
 decal(b,pcb,0,.398,.382,3.299,1.756);
 block(b,steel,0,.408,.413,1.24,1.24,.065,.032);
 block(b,dark,0,.408,.474,1.092,1.092,.086,.034);
 label(b,'INPUT',0,.451,.523,.871,.263,'#f5f6f1');hatch(b,0,.133,.523,.86,.091);
 for(let i=0;i<10;i++)for(let s of [-1,1])block(b,steel,s*.642,.92-i*.116,.435,.151,.037,.037);
 block(a,paper,0,.341,.57,4.091,2.347,.619,.305);
 block(a,carbon,0,.434,.869,1.896,1.346,.122,.058);
 block(a,alloy,0,.457,.938,1.76,1.201,.028,.012);
 block(a,dark,0,.457,.964,1.697,1.119,.034,.014);
 label(a,'03',-.206,.523,.989,.834,.755,'#ff8549');
 hatch(a,.516,.442,.992,.231,.907);
 for(let s of [-1,1]){
  let x=2.047*s;
  block(a,s===1?lemon:paper,x,-.156,.606,1.519,3.118,.661,.307).rotation.z=.126*s;
  let stick=group(a,s*1.046,-.658,.876);
  disc(stick,alloy,0,0,0,.56,.134);disc(stick,carbon,0,0,.07,.517,.201);
  rim(stick,lemon,0,0,.167,.433,.034);disc(stick,steel,0,0,.249,.187,.184);
  disc(stick,dark,0,0,.366,.388,.167);rim(stick,rubber,0,0,.456,.324,.054);
  disc(stick,rubber,0,0,.447,.303,.015);
  bolt(a,2.322*s,-1.299,.921);bolt(a,2.392*s,1.065,.921);
  block(a,carbon,s*1.213,1.066,.9,.327,.151,.102,.038);
 }
 disc(a,alloy,-1.848,.306,.934,.652,.044);
 for(let i=0;i<4;i++){
  const u=i*pi/2;
  let x=1.882+.414*Math.cos(u),y=.342+.414*Math.sin(u);
  disc(a,alloy,x,y,.951,.223,.094);disc(a,carbon,x,y,1.032,.184,.154);
  label(a,'BYXA'[i],x,y,1.114,.138,.141,'#f4f4f3');
  block(a,carbon,-1.848,.319,1.04,.388,1.088,.175,.045).rotation.z=u;
 }
 grille(a,0,-.528,.89,.712,.196,'front',10);
 label(d,'INPUT   /   03',0,.331,-1.031,1.844,.358,'#ff8549','back');
 return parts
}


// viewer.js
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const compact=matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse)');
const stillMode=()=>compact.matches||reduced.matches;
function batch(root){
 const sets=new Map();
 root.updateMatrixWorld(true);
 const inv=root.matrixWorld.clone().invert();
 root.traverse(m=>{
  if(!m.isMesh||m.material.transparent)return;
  const key=m.geometry.uuid+m.material.uuid;
  if(!sets.has(key))sets.set(key,[]);sets.get(key).push(m)
 });
 for(const list of sets.values()){
  if(list.length<2)continue;
  const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
  inst.castShadow=inst.receiveShadow=true;
  list.forEach((m,i)=>{inst.setMatrixAt(i,inv.clone().multiply(m.matrixWorld));m.removeFromParent()});
  root.add(inst)
 }
}
function initViewer(){
 const container=document.querySelector('.stage'),canvas=document.querySelector('#machine'),still=document.querySelector('#still');
 const presets=[[-.620,.445],[-.52,.29],[-.448,.319]];
 let cur=0,open=false,offset=0,rot=0,pitch=0,yawGoal=0,pitchGoal=0,frame=0,prepared=false,last=0,gl,scene,cam,root,shadows,lead=[];
 const models=[],parts=[];
 function fallback(){
  prepared=false;container.classList.add('flat');still.src=stills[2*cur+Number(open)];
  canvas.hidden=true;still.hidden=false;
  document.querySelector('#restore').hidden=true;
  document.querySelector('#gesture').textContent=localise('模型预览', "Model preview")
 }
 function init(){
  const opts={alpha:true,antialias:true,powerPreference:'low-power'};
  const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
  if(!context)throw Error('WebGL unavailable');
  gl=new T.WebGLRenderer({canvas,context,...opts});
  gl.setClearColor(0,0);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  scene=new T.Scene();cam=new T.OrthographicCamera(-4,4,4,-4,.05,75);cam.position.z=20;
  scene.add(new T.HemisphereLight(0xf1f6ff,0xb3bccb,1.78));
  const sun=new T.DirectionalLight(0xfff9ef,2.14);sun.position.set(-4,8,5);sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:30});
  sun.shadow.normalBias=.009;sun.shadow.bias=-.00014;scene.add(sun);
  let back=new T.DirectionalLight(0xe3ebff,2.07);back.position.set(4,4,-6);scene.add(back);
  root=group(scene);
  prepared=true;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',()=>{container.classList.remove('flat');still.hidden=true;canvas.hidden=false;document.querySelector('#restore').hidden=false;document.querySelector('#gesture').textContent=localise('拖动旋转', "Drag to rotate");prepared=true;set(cur,true);resize()});
 }
 function setup(i){
  if(models[i])return;
  models[i]=group(root);parts[i]=[buildServer,buildReplay,buildPad][i](models[i]);
  for(let p of parts[i]){p.userData.base=p.position.clone();batch(p)}
  if(i===0)wire(0)
 }
 function wire(s){
  if(lead.length&&Math.abs(lead[0].userData.offset-s)<.0003)return;
  for(let m of lead){m.geometry.dispose();m.removeFromParent()}lead=[];
  for(let i=0;i<2;i++){
   const top=i===0?1.026+s:.017,end=i===0?.017:-.994-s;
   const z=i===0?.918:.558;
   const a=pipe(models[0],i===0?lemon:carbon,[[2.248,top,z],[2.55,top,z],[2.736,top-.119,z+.01],[2.818,(top+end)/2,z+.036],[2.736,end+.119,z+.01],[2.55,end,z],[2.248,end,z]],.078);a.userData.offset=s;lead.push(a)
  }
  const b=pipe(models[0],lemon,[[2.248,1.026+s,.558],[2.538,1.026+s,.558],[2.705,.896+s,.474],[2.75,.59+s,.36],[2.73,.052,.298],[2.79,-.541-s,.524],[2.68,-.942-s,.863],[2.471,-.994-s,.922],[2.248,-.994-s,.922]],.067);lead.push(b)
 }
 function draw(){
  if(!prepared)return;
  root.rotation.set(pitch,rot,0,'XYZ');
  const span=[7.18,7.38,7.32][cur]+offset*[1.26,1.42,1.84][cur];
  cam.zoom=8/span;cam.updateProjectionMatrix();
  for(let i=0;i<3;i++){
   const p=parts[cur][i];p.position.copy(p.userData.base);
   if(cur===2){p.position.z+=offset*1.37*(1-i);p.position.y-=offset*1.073*(1-i)}
   else p.position.y+=offset*(1-i)*(cur===1?.89:1.081)
  }
  models[cur].position.set(cur===0?-.154:0,cur===1?.06+offset*.285:cur===2?.145:0,0);
  if(cur===0)wire(offset*1.081);
  container.style.setProperty('--spread',offset.toFixed(3));
  container.classList.toggle('angled', Math.abs(rot-presets[cur][0])>.18||Math.abs(pitch-presets[cur][1])>.12);
  gl.render(scene,cam)
 }
 function tick(t){
  frame=0;if(!prepared)return;
  const dt=Math.min((t-last)||16,50);last=t;
  const k=reduced.matches?1:1-Math.exp(-dt/83);
  rot+=(yawGoal-rot)*k;pitch+=(pitchGoal-pitch)*k;
  offset+=(Number(open)-offset)*(reduced.matches?1:1-Math.exp(-dt/133));
  let done=Math.abs(rot-yawGoal)+Math.abs(pitch-pitchGoal)+Math.abs(offset-Number(open))<.001;
  if(done){rot=yawGoal;pitch=pitchGoal;offset=Number(open)}
  draw();if(!done)request()
 }
 function request(){if(prepared&&!frame)frame=requestAnimationFrame(tick)}
 function resize(){
  if(!prepared)return;
  const size=Math.min(1680,Math.round(container.offsetWidth*Math.min(2,devicePixelRatio*1.18)));
  if(size>0&&canvas.width!==size){gl.setSize(size,size,false);draw()}
 }
 function reset(immediate=false){
  [yawGoal,pitchGoal]=presets[cur];rot=yawGoal+(rot-yawGoal)%(pi*2);
  if(Math.abs(rot-yawGoal)>pi)rot-=Math.sign(rot-yawGoal)*2*pi;
  if(immediate||reduced.matches){rot=yawGoal;pitch=pitchGoal;offset=Number(open);draw()}else request()
 }
 function set(i,init=false){
  cur=i;open=false;if(!prepared)return fallback();
  setup(i);models.forEach((a,j)=>a.visible=j===i);offset=0;
  if(!init&&!stillMode())rot=presets[cur][0]-.54;
  reset(init||stillMode());draw()
 }
 function separate(v){open=v;if(!prepared)return fallback();reset()}
 let pointer=null;
 function press(e){
  if(!prepared||e.button!==0||pointer)return;
  pointer=[e.pointerId,e.clientX,e.clientY,yawGoal,pitchGoal];canvas.setPointerCapture(e.pointerId);canvas.classList.add('hold')
 }
 canvas.addEventListener('pointerdown',press);
 canvas.addEventListener('pointermove',e=>{
  if(!pointer||e.pointerId!==pointer[0])return;
  const dx=e.clientX-pointer[1],dy=e.clientY-pointer[2];
  yawGoal=pointer[3]+dx/container.offsetWidth*6.6;
  pitchGoal=T.MathUtils.clamp(pointer[4]+dy/container.offsetWidth*4,-1.14,1.36);request()
 });
 canvas.addEventListener('lostpointercapture',()=>{pointer=null;canvas.classList.remove('hold')});
 try{init();set(0,true);resize();new ResizeObserver(resize).observe(container)}
 catch(e){console.warn('Static projection',e.message);fallback()}
 return {set,reset,separate}
}


// worlds.js
// Compact workshop dioramas. Coordinates are in model units, Y up.
const yellowLamp=new T.MeshBasicMaterial({color:0xff9a5e});
const whiteLamp=new T.MeshBasicMaterial({color:0xe3faff});
const knot=(g,c,x,y,z,r)=>mesh(g,geo('ball'+r,()=>new T.SphereGeometry(r,18,12)),c,x,y,z);
function strip(g,x,z,length,alongZ=false){
 const rail=group(g,x,0,z);if(alongZ)rail.rotation.y=pi/2;
 const count=Math.ceil(length/1.23);
 for(let i=0;i<=count;i++){
  const k=-length/2+i*length/count;
  block(rail,alloy,k,.42,0,.059,.83,.069);block(rail,carbon,k,.113,0,.139,.197,.128);
 }
 block(rail,lemon,0,.837,0,length+.061,.068,.081,.019);
 block(rail,steel,0,.414,0,length,.048,.047)
}
function footing(a,id){
 const base=group(a);
 block(base,carbon,0,-.836,0,9.84,.217,6.97,.089);
 block(base,steel,0,-.523,0,10.025,.505,7.148,.105);
 block(base,carbon,0,-.274,0,10.191,.183,7.244,.044);
 block(base,paper,0,-.119,0,10.273,.239,7.31,.066);
 for(let j=-4;j<=4;j++)for(let i=-3;i<=3;i++)
  block(base,(i+j)%4===0?shell:0xd7dcdd,j*1.105,.014,i*.994,1.09,.038,.978,.013);
 for(const k of [-1,1]){
  for(const t of [-1,1]){
   block(base,carbon,4.572*k,-.534,t*3.444,.575,.581,.494,.062);
   block(base,lemon,4.572*k,-.46,t*3.494,.538,.277,.488,.036);
   bolt(base,4.572*k,-.458,t*3.741,'z',.075);
   bolt(base,4.9*k,.041,3.378*t,'y',.056);
  }
  block(base,lemon,4.997*k,-.38,0,.097,.196,5.748);
  for(let j=0;j<5;j++)grille(base,5.033*k,-.624,j*1.112-2.224,.952,.166,k>0?'right':'left',13);
 }
 block(base,carbon,-1.62,-.513,3.597,4.834,.46,.152,.04);
 label(base,['01    //    NETWORK','02    //    REVIEW','03    //    INPUT'][id],-1.659,-.498,3.689,3.99,.319,'#f6f7f5');
 hatch(base,2.654,-.486,3.588,2.681,.263);
 for(const x of [-4.314,4.314])strip(base,x,-3.24,1.224);
 for(let i=0;i<10;i++)block(base,steel,-3.603+i*.708,.071,3.177,.428,.078,.031)
}
function mast(a,x,z,h){
 const b=group(a,x,0,z);
 disc(b,alloy,0,.193,0,.251,.382,'y');disc(b,paper,0,h*.505,0,.069,h,'y');
 for(let i=0;i<6;i++)disc(b,i===5?lemon:carbon,0,h-.232-i*.244,0,.113,.089,'y');
 disc(b,yellowLamp,0,h,0,.092,.163,'y');disc(b,lemon,0,.491,0,.135,.403,'y')
}
function liveScreen(feed){
 const title=feed===0?'GAME-SERVER  /  RTT':feed===1?'ADVANTAGE  /  WIN':'INPUT  /  DELAY';
 const key=feed===0?loadIndex:feed===1?reviewIndex:inputIndex;
 return ink('screen-'+feed+'-'+key,640,380,(ctx,w,h)=>{
  ctx.fillStyle='#0d212c';ctx.fillRect(0,0,w,h);ctx.fillStyle='#ff8549';
  ctx.font='bold 36px Consolas';ctx.fillText(title,28,53);
  ctx.fillStyle='#f8feff';ctx.font='900 115px Arial';
  const data=feed===0?bench[key][3].toFixed(2)+' ms':feed===1?Math.round(100*comparisons[key][0][0]/comparisons[key][0][1])+'%':key*100+' ms';
  ctx.fillText(data,25,190);
  ctx.fillStyle='#ff8549';ctx.font='bold 29px Consolas';ctx.fillText(feed===0?bench[key][0]+' CONNECTIONS':feed===1?'CN   '+comparisons[key][0].join(' / '):'SIMULATION',31,242);
  const vals=feed===0?bench.map(row=>row[3]/8.25):feed===1?comparisons[key].map(([a,b])=>a/b):[.1,.5,1];
  let step=577/vals.length;vals.forEach((v,i)=>{ctx.fillStyle=i===key||feed===1&&i===0?'#ff8549':'#5d889b';ctx.fillRect(29+i*step,347-v*83,step-9,Math.max(6,v*83))})
 },true)
}
function stationPC(a,x,z,yaw,feed=-1){
 const k=group(a,x,0,z);k.rotation.y=yaw;
 block(k,carbon,0,.599,0,1.75,1.167,.958,.068);block(k,paper,0,.673,.016,1.863,.967,.985,.083);
 block(k,steel,0,1.231,0,1.965,.151,1.121,.037);
 grille(k,-.379,.72,.515,.653,.344,'front',13);
 block(k,carbon,.411,.69,.528,.682,.342,.048);
 for(let i=0;i<4;i++)block(k,i===2?yellowLamp:alloy,.185+i*.151,.691,.564,.073,.215,.029);
 block(k,carbon,0,1.577,-.319,.148,.668,.105);
 let tv=group(k,0,1.934,-.371);tv.rotation.x=-.152;
 block(tv,carbon,0,0,0,1.776,.997,.118,.049);
 const screen=decal(tv,feed<0?monitorTexture():liveScreen(feed),0,0,.065,1.65,.874);
 if(feed>=0)screen.userData.feed=feed;
 block(k,carbon,-.11,1.328,.185,1.104,.063,.375,.021);
 for(let i=0;i<8;i++)for(let j=0;j<3;j++)block(k,i===7?lemon:steel,-.561+i*.13,1.373,.067+j*.114,.106,.033,.092);
 disc(k,lemon,.669,1.383,.241,.116,.126,'y');
 return k
}
function plant(a,movers){
 footing(a,0);
 strip(a,-4.91,1.088,3.93,true);strip(a,4.91,-1.09,3.928,true);
 for(let j=0;j<3;j++){
  const k=group(a,-3.944+1.708*j,0,-1.62);
  block(k,carbon,0,2.118,0,1.62,4.21,2.524,.091);
  block(k,shell,0,2.151,-.077,1.697,4.12,2.327,.05);
  block(k,paper,0,4.231,-.012,1.728,.185,2.491,.051);
  block(k,dark,0,2.095,1.191,1.499,4.159,.204,.028);
  for(let n=0;n<9;n++){
   const v=.434+.382*n;
   block(k,n%4===0?steel:rubber,0,v,1.298,1.373,.333,.086,.017);
   grille(k,-.168,v,1.352,.85,.206,'front',16);
   for(let i=0;i<3;i++)block(k,(i+j+n)%4?yellowLamp:dark,.384+i*.089,v,1.351,.033,.139,.013);
  }
  for(let x of [-.77,.77]){
   block(k,paper,x,2.104,1.282,.101,4.212,.212,.027);
   for(let i=0;i<5;i++)bolt(k,x,.375+i*.886,1.397,'z',.024);
  }
  block(k,j===1?lemon:paper,0,3.931,1.341,1.428,.406,.137,.021);
  label(k,'R  /  0'+(j+1),0,3.933,1.42,1.016,.258);
  for(let t of [-1,1]){
   let f=group(k,0,4.332,.551*t);f.rotation.x=-pi/2;fan(f,0,0,0,.444,'front');
  }
  for(let n=0;n<3;n++)grille(k,.859,1+n,-.028,1.777,.539,'right',24);
  for(let s=0;s<2;s++)pipe(k,s===0?lemon:carbon,[[.753,3.651-s*.416,1.285],[.966,3.681-s*.416,1.417],[1.011,3.285-s*.416,1.452],[.928,1.184-s*.408,1.425],[.784,.735-s*.416,1.419]],.043);
 }
 // Conduit, heat exchanger and relay dish
 block(a,steel,2.38,1.047,-1.723,4.115,2.068,2.845,.166);
 block(a,paper,2.38,1.277,-1.708,4.24,1.854,2.927,.111);
 block(a,carbon,2.341,1.235,-.227,3.77,1.446,.129,.046);
 for(let n=0;n<3;n++)fan(a,1.172+n*1.179,1.235,-.141,.501,'front');
 grille(a,4.518,1.288,-1.708,2.416,1.118,'right',32);
 block(a,lemon,2.28,2.248,-1.701,4.287,.109,2.86,.039);
 disc(a,alloy,2.731,2.394,-1.682,.959,.24,'y');
 disc(a,carbon,2.731,2.745,-1.682,.336,.632,'y');
 const dish=group(a,2.733,3.627,-1.651);dish.rotation.x=.745;dish.rotation.z=.33;
 const bowl=new T.LatheGeometry([new T.Vector2(.001,-.18),new T.Vector2(.36,-.14),new T.Vector2(.81,.01),new T.Vector2(1.324,.383)],48);
 mesh(dish,bowl,new T.MeshStandardMaterial({color:paper,side:T.DoubleSide}),0,0,0);
 rim(dish,alloy,0,.382,0,1.329,.044,'y');
 for(let i=0;i<4;i++){
  let r=group(dish);r.rotation.y=i*pi/2;
  pipe(r,alloy,[[0,.348,1.254],[0,.637,.737],[0,1.045,0]],.022)
 }
 disc(dish,lemon,0,1,0,.186,.272,'y');disc(dish,carbon,0,.902,0,.21,.091,'y');
 mast(a,.844,-2.63,4.73);
 stationPC(a,3.289,1.977,-.283,0);
 for(let n=0;n<3;n++){
  const z=1.32+n*.491;
  const points=[[-3.936+n*1.708,.214,-.193],[-3.936+n*1.708,.141,z-.335],[-3.612+n*1.708,.141,z],[-2.939+n*1.708,.141,z],[1.969,.141,z],[2.501,.411,1.995]];
  const c=pipe(a,n===1?carbon:alloy,points,.121);
  const path=c.geometry.parameters.path;
  const stripe=pipe(a,n===1?lemon:paper,points.map(([x,y,z])=>[x,y+.101,z]),.04);
  let orb=knot(movers,yellowLamp,0,0,0,.16);
  orb.userData.update=time=>orb.position.copy(path.getPointAt((.17+n*.315+time*.00023)%1)).y+=.132
 }
 for(let k=0;k<4;k++)block(a,lemon,.57+k*.35,.104,.492,.258,.11,.405,.022);
}
function scoreboard(id){
 return ink('review-screen-'+id,720,500,(c,w,h)=>{
  c.fillStyle='#162429';c.fillRect(0,0,w,h);
  c.strokeStyle='#2a3a40';c.lineWidth=1;
  for(let i=0;i<24;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,h);c.moveTo(0,i*32);c.lineTo(w,i*32);c.stroke()}
  c.fillStyle='#ff8549';c.fillRect(36,38,30,30);c.font='bold 31px Consolas, monospace';c.fillStyle='#f3f4ed';c.fillText(id?'ADVANTAGE  /  WIN':'REVIEW  /  VCT',91,64);
  c.font='900 164px Arial';c.fillText(id?'54%':'109',28,262);
  c.fillStyle='#ff8549';c.font='bold 38px Consolas';c.fillText(id?'CN    30 / 56':'ROUNDS   /   06 MAPS',43,328);
  c.fillRect(42,378,id?340:622,18);c.fillStyle='#80a9b9';c.fillRect(42,422,id?562:26/109*622,18)
 },true)
}
function replay(a,movers){
 footing(a,1);
 for(let i=-1;i<=1;i++){
  const g=group(a,i*3.242,0,-2.149+Math.abs(i)*.672);g.rotation.y=-i*.418;
  block(g,carbon,0,.536,0,2.65,1.018,.853,.048);
  for(const s of [-1,1]){
   block(g,steel,s*1.104,2.143,0,.142,4.284,.232);
   block(g,lemon,s*1.104,4.234,0,.192,.394,.277);
   block(g,paper,s*.844,1.443,.063,.181,1.403,.315);
  }
  block(g,paper,0,2.97,0,3.253,2.531,.375,.089);
  block(g,carbon,0,2.991,.188,3.137,2.366,.088,.031);
  let face=decal(g,i===0?monitorTexture():i>0?liveScreen(1):scoreboard(false),0,2.991,.243,2.965,2.154);
  if(i===1)face.userData.feed=1;
  block(g,lemon,0,1.602,0,3.262,.118,.403);
  grille(g,0,.558,.448,2.291,.483,'front',35)
 }
 disc(a,carbon,0,.298,1,2.315,.512,'y',72);
 disc(a,steel,0,.57,1,2.296,.133,'y',72);rim(a,lemon,0,.695,1,2.153,.069,'y');
 disc(a,dark,0,.654,1,2.037,.11,'y',72);
 const table=group(a,0,.73,1);table.rotation.y=-.64;
 for(let i=-4;i<=4;i++){
  let l=Math.sqrt(4-(i*.407)**2)*2;
  if(i===0)l=4;
  block(table,alloy,0,0,i*.407,l,.015,.015);block(table,alloy,i*.407,0,0,.015,.015,l)
 }
 for(const [x,z,w,d,h] of [[-1.21,.074,.24,1.55,.361],[-.95,-.713,.74,.24,.361],[.88,.69,.713,.24,.441],[1.22,.189,.262,1.223,.44],[0,.01,.465,.465,.306],[-.28,-1.278,.909,.275,.29],[-.23,1.249,1.06,.244,.286]]){
  block(table,shell,x,h/2,z,w,h,d,.026);block(table,paper,x,h,z,w,.041,d)
 }
 for(const [x,z,c] of [[-.652,-.149,lemon],[-.39,.672,lemon],[.681,-.84,bright],[.868,-.43,bright],[.433,.31,bright]]){
  disc(table,c,x,.221,z,.131,.425,'y');knot(table,c,x,.448,z,.113)
 }
 const sweep=group(movers,0,.769,1);
 block(sweep,yellowLamp,.958,0,0,1.91,.025,.042);
 sweep.userData.update=t=>{sweep.rotation.y=t*.00054};
 for(let s of [-1,1]){
  stationPC(a,s*3.604,1.406,-s*.43);strip(a,s*4.839,.93,2.81,true);
  for(let i=0;i<2;i++)block(a,i?carbon:lemon,s*3.558,.118,2.546+i*.137,1.578,.132,.073)
 }
}
function actuator(a,movers){
 footing(a,2);
 strip(a,-4.82,-.208,5.605,true);strip(a,4.84,-.351,4.818,true);
 const deck=group(a,-.39,0,-.227);
 for(let i=0;i<3;i++){
  let x=-3.4+i*3.28;
  block(deck,carbon,x,.14,-2.529,3.121,.229,1.094,.042);
  for(let j=0;j<6;j++)block(deck,j<2?lemon:steel,x-1.224+j*.486,.275,-2.529,.329,.126,.832,.03)
 }
 disc(deck,carbon,-2.706,.281,0,1.432,.523,'y');disc(deck,shell,-2.706,.604,0,1.308,.219,'y');
 disc(deck,lemon,-2.706,.841,0,1.134,.281,'y');disc(deck,alloy,-2.706,1.14,0,.843,.468,'y');
 for(let n=0;n<12;n++)bolt(deck,-2.706+.953*Math.sin(pi*n/6),1.003,.953*Math.cos(pi*n/6),'y',.068);
 // Twin mechanical linkages, articulated joints, touch probe
 function linkage(x1,y1,x2,y2,w,c){
  const g=group(deck,(x1+x2)/2,(y1+y2)/2,0),l=Math.hypot(x2-x1,y2-y1);g.rotation.z=Math.atan2(y2-y1,x2-x1);
  block(g,steel,0,0,0,l+.12,w*.73,.844,.093);
  for(let s of [-1,1]){
   block(g,c,0,0,s*.414,l+.185,w,.269,.087);block(g,carbon,0,0,s*.556,l*.6,.121,.019);
  }
 }
 function pivot(x,y,r){
  disc(deck,carbon,x,y,0,r,1.221);
  for(let s of [-1,1]){
   disc(deck,steel,x,y,s*.614,.836*r,.068);disc(deck,bright,x,y,s*.662,r*.633,.062);
   disc(deck,carbon,x,y,s*.707,r*.221,.088,'z',6);
   for(let n=0;n<6;n++)bolt(deck,x+r*.447*Math.cos(n*pi/3),y+r*.447*Math.sin(n*pi/3),s*.695,'z',.031)
  }
 }
 linkage(-2.706,1.572,-1.42,4.771,.962,lemon);linkage(-1.42,4.771,1.582,3.58,.806,paper);
 pivot(-2.706,1.572,.734);pivot(-1.42,4.771,.67);pivot(1.582,3.58,.48);
 for(let i=0;i<2;i++)pipe(deck,i?lemon:carbon,[[-3.103,1.241,.53],[-3.171,2.281,.451],[-2.424,4.324,.454],[-1.853,5.518,.37],[-.431,5.198,.371],[1.446,4.433,.37],[1.854,4.119,.279],[1.892,3.262,.23]].map(([x,y,z])=>[x,y+i*.148,z-i*.292]),.074);
 disc(deck,carbon,1.582,2.889,0,.343,.841,'y');disc(deck,lemon,1.582,2.548,0,.402,.204,'y');
 disc(deck,paper,1.582,2.229,0,.204,.588,'y');disc(deck,carbon,1.582,1.98,0,.228,.109,'y');
 disc(deck,alloy,1.582,.233,0,1.749,.402,'y',64);
 disc(deck,paper,1.582,.515,0,1.662,.18,'y',64);
 for(let i=0;i<30;i++){
  const m=group(deck,1.582,.621,0);m.rotation.y=i*pi/15;
  block(m,i%5===0?carbon:steel,0,0,1.46,.044,.037,i%5===0?.312:.151)
 }
 disc(deck,carbon,1.582,.717,0,1.183,.324,'y');
 disc(deck,alloy,1.582,.893,0,1.092,.15,'y');
 let probe=group(movers,1.192,0,-.227);
 disc(probe,steel,0,1.856,0,.111,.61,'y');disc(probe,lemon,0,1.543,0,.199,.11,'y');
 let button=group(movers,1.192,0,-.227);
 disc(button,lemon,0,1.116,0,.939,.301,'y',48);
 label(button,'A',0,1.28,0,.697,.815,'#13191c','top');
 let ring=rim(movers,yellowLamp,1.192,.665,-.227,1.323,.046,'y');
 let flash=disc(movers,whiteLamp,1.192,1.292,-.227,.303,.059,'y');
 probe.userData.update=(t,trigger)=>{
   const h=trigger<0?0:Math.min(1,trigger/105,Math.max(0,1-(trigger-175)/188));
   probe.position.y=-.369*h;button.position.y=-Math.max(0,.369*h-.226);
   flash.visible=trigger>65&&trigger<155;
   ring.scale.setScalar(1+.155*Math.max(0,Math.sin(Math.min(pi,trigger/169))));
 };
 block(a,carbon,.105,.316,2.438,5.787,.522,1.341,.112);
 for(let i=-1;i<=1;i++){
  const k=group(a,1.828*i+.111,.641,2.432);
  block(k,i?paper:lemon,0,0,0,1.63,.318,1.103,.078);
  label(k,['0','100','200'][i+1],0,.167,0,.954,.519,'#1f252a','top')
 }
 stationPC(a,3.841,-1.683,-.362,2);mast(a,4.348,-2.791,3.659);
}
function newWorldViewer(){
 const canvas=document.createElement('canvas');
 let gl,scene,cam,lightRig,view,spin,torch,frame=0,dirty=true,last=0,id=-1,offset=0,clock=0,drag=null,previous=0,zo=1,zto=1,now=.45,tilt=.45,az=-.53,goal=-.53;
 let active=false,playing=!stillMode(),focus=-1,trigger=-1;
 const cache=[];
 const presets=[[-.58,.475],[-.344,.492],[-.516,.452]];
 let ro=new ResizeObserver(resize);
 function boot(){
  const op={alpha:true,antialias:true,powerPreference:'low-power'},context=canvas.getContext('webgl2',op)||canvas.getContext('webgl',op);
  if(!context)throw Error('No WebGL');
  gl=new T.WebGLRenderer({canvas,context,...op});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.shadowMap.autoUpdate=false;gl.setClearColor(0,0);
  scene=new T.Scene();cam=new T.OrthographicCamera(-8,8,6,-6,.1,80);cam.position.z=26;
  lightRig=new T.HemisphereLight(0xf4f8ff,0xbcc4db,1.73);scene.add(lightRig);
  torch=new T.DirectionalLight(0xfff6eb,2.28);torch.position.set(-6,12,7);torch.castShadow=true;
  Object.assign(torch.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.1,far:36});
  torch.shadow.mapSize.set(1536,1536);torch.shadow.normalBias=.014;torch.shadow.bias=-.0002;scene.add(torch);
  const rimLight=new T.DirectionalLight(0xd9e7ff,2.09);rimLight.position.set(5.8,4.375,-8);scene.add(rimLight);
  view=group(scene);spin=group(view);spin.position.y=-1.398;
  canvas.setAttribute('aria-label',localise('三维工作台，拖动旋转', "3D workbench. Drag to rotate."));
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();staticView()});
  canvas.addEventListener('webglcontextrestored',()=>{if($('#scape'))mount(id)})
 }
 function resize(){
  if(!active||!canvas.parentElement)return;
  let w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;
  if(!w||!h)return;
  const factor=Math.min(2,devicePixelRatio*1.28,1980/w,1630/h);
  gl.setSize(Math.round(w*factor),Math.round(h*factor),false);
  let sx=Math.max(13.67,10.41*w/h),sy=sx*h/w;
  Object.assign(cam,{left:-sx/2,right:sx/2,top:sy/2,bottom:-sy/2});cam.updateProjectionMatrix();dirty=true;draw(performance.now())
 }
 function draw(ts){
  if(!active)return;
  const n=cache[id];view.rotation.set(tilt,az,0,'XYZ');
  cam.zoom=zo;cam.updateProjectionMatrix();
  const night=document.documentElement.dataset.theme==='dark';
  lightRig.intensity=night?1.25:1.73;torch.intensity=night?1.96:2.28;
  n.dynamic.children.forEach(el=>{if(el.userData.update)el.userData.update(clock,trigger>=0?ts-trigger:-1)});
  if(dirty){gl.shadowMap.needsUpdate=true;dirty=false}
  gl.render(scene,cam);
 }
 function loop(ts){
  frame=0;if(!active)return;
  const dt=Math.min(64,ts-last||16);last=ts;
  const blend=reduced.matches?1:1-Math.exp(-dt/95);
  if(playing)clock+=dt;
  const move=Math.abs(az-goal)+Math.abs(tilt-now)+Math.abs(zto-zo)>.001;
  if(move){az+=(goal-az)*blend;tilt+=(now-tilt)*blend;zo+=(zto-zo)*blend;dirty=true}
  const hit=trigger>=0&&ts-trigger<405;
  if(trigger>=0&&!hit)trigger=-1;
  if(dirty||hit||ts-previous>=40||!playing){draw(ts);previous=ts}
  if(move||hit||playing&&id!==2&&!document.hidden)request();
 }
 function request(){if(active&&!frame)frame=requestAnimationFrame(loop)}
 function staticView(){
  stop();const slot=$('#scape');if(!slot)return;
  slot.innerHTML='<img class="backup" src="'+landscapes[id]+'" alt="'+labs[id].title+`${localise("场景", " scene")}"/>`;$('.camera').hidden=true;
 }
 function reset(immediate=false){
  [goal,now]=presets[id];zto=1;az=goal+(az-goal+3*pi)%(2*pi)-pi;
  if(immediate||reduced.matches){az=goal;tilt=now;zo=1}dirty=true;request()
 }
 function stop(){active=false;cancelAnimationFrame(frame);frame=0;ro.disconnect();drag=null;trigger=-1}
 function mount(i){
  stop();id=i;
  try{
   if(!gl)boot();
   if(gl.getContext().isContextLost())return staticView();
   if(!cache[i]){
    const elem=group(spin),fixed=group(elem),dynamic=group(elem);
    [plant,replay,actuator][i](fixed,dynamic);batch(fixed);
    let display;fixed.traverse(o=>{if(o.userData.feed===i)display=o});cache[i]={elem,dynamic,display}
   }
   cache.forEach((r,j)=>r.elem.visible=j===i);if(cache[i].display)cache[i].display.material=liveScreen(i);
   $('#scape').replaceChildren(canvas);active=true;
   reset(true);resize();ro.observe($('#scape'));syncPause()
  }catch(e){console.warn('Scene projection:',e.message);staticView()}
 }
 function syncPause(){
  const b=$('#pauseLab');if(!b)return;b.hidden=id===2;b.title=playing?localise('暂停场景动画', "Pause animation"):localise('播放场景动画', "Play animation");b.setAttribute('aria-label',b.title);b.innerHTML=playing?'<svg viewBox="0 0 24 24"><path stroke-width="4" d="M8 5v14m8-14v14"/></svg>':ico('run')
 }
 canvas.onpointerdown=e=>{if(e.button===0&&!drag){drag=[e.pointerId,e.clientX,e.clientY,goal,now];canvas.setPointerCapture(e.pointerId)}};
 canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag[0])return;
  goal=drag[3]+(e.clientX-drag[1])/canvas.clientWidth*5;
  now=T.MathUtils.clamp(drag[4]+(e.clientY-drag[2])/canvas.clientHeight*2,.095,1.303);request()
 };
 canvas.onlostpointercapture=()=>drag=null;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
 canvas.onpointerup=e=>{
  if(id!==2||!drag||Math.hypot(e.clientX-drag[1],e.clientY-drag[2])>5)return;
  const r=canvas.getBoundingClientRect(),caster=new T.Raycaster();
  caster.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam);
  const hits=caster.intersectObject(cache[2].elem,true);if(!hits.length)return;
  const p=cache[2].elem.worldToLocal(hits[0].point.clone());
  if(Math.abs(p.z-2.432)<.645&&p.y>.54&&Math.abs(p.x)<2.82){inputIndex=Math.max(0,Math.min(2,Math.round((p.x-.111)/1.828)+1));updateScope();triggerSample()}
  else if(Math.hypot(p.x-1.192,p.z+.227)<1.25)triggerSample()
 };
 return {mount,stop,reset,update(){dirty=true;request()},refresh(){if(active&&cache[id].display){cache[id].display.material=liveScreen(id);draw(performance.now())}},pause(){playing=!playing;syncPause();request()},hit(){trigger=performance.now();request()},
   zoom(v){zto=T.MathUtils.clamp(zto+v,.75,1.55);request()},rotate(v){goal+=v;request()}}
}



// app.js
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const ico=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const gh='https://github.com/Anthonyz5527083/';
const chapters=[
 {name:localise('工程开发', "Engineering"),en:'ENGINEERING',title:['GAME','SERVER'],id:0,model:localise('服务端机箱', "Server chassis"),tag:localise('Go 游戏服务端', "Go game server"),desc:localise('为 2–8 人房间实现 20 Hz 权威同步。客户端只提交移动方向，服务端每 50 毫秒推进模拟并广播快照。', "The server runs a 20 Hz simulation for rooms of 2–8 players. Clients send only movement directions. Every 50 ms, the server sends everyone the same snapshot."),keys:[localise('网关接入', "Gateway"),localise('房间管理', "Rooms"),localise('模拟同步', "Simulation")]},
 {name:localise('射击策划', "FPS design"),en:'SHOOTER DESIGN',title:['VCT','REVIEW'],id:5,model:localise('回放终端', "Replay console"),tag:localise('VCT 职业比赛复盘', "VCT match review"),wip:true,desc:localise('有了人数优势，为什么还会丢掉回合？从 109 个回合中挑出 26 个被翻盘的样本，对照位置图和录像找原因。', "How do teams lose a round with a player advantage? I isolated 26 reversals in 109 rounds and compared player positions with video footage."),keys:[localise('录像回看', "Replay"),localise('回合标记', "Round tags"),localise('数据记录', "Data")]},
 {name:localise('战斗策划', "Combat"),en:'COMBAT DESIGN',title:['INPUT','LAB'],id:6,model:localise('输入控制器', "Input controller"),tag:localise('战斗手感优化', "Combat timing"),wip:true,desc:localise('攻击快结束时按下闪避，能接上吗？用两组角色对照输入缓存，再试试不同延迟下的动作反馈。', "Can a player dodge just before an attack ends? Compare two input buffers side by side, then change the delay to see how quickly the action feels responsive."),keys:[localise('输入缓存', "Input buffer"),localise('动作衔接', "Transitions"),localise('反馈时机', "Feedback")]}
];
function chart(){
 let ticks='',traces='';
 for(let i=0;i<180;i++){
  let a=i*2,skip=(a>100&&a<128)||(a>183&&a<214)||(a>282&&a<295);
  if(!skip)ticks+='<path transform="rotate('+a+')" d="M0 -442 v'+(i%15===0?25:i%5===0?15:6)+'" stroke-width="'+(i%15===0?2:1.3)+'"/>';
 }
 $('.halo').innerHTML='<svg viewBox="-500 -500 1000 1000"><g stroke="#79858d" opacity=".59">'+ticks+'<circle r="450" stroke-width=".85"/><circle r="393" stroke-dasharray="3 7" stroke-width="1"/><circle r="326" stroke-width=".85"/><path d="M-478 0H478M0-475V474" stroke-width=".7" stroke-dasharray="7 5"/></g><circle r="450" stroke="#1a2025" stroke-width="3" stroke-dasharray="95 618 49 1080 140 900" transform="rotate(102)"/><circle r="450" stroke="#ff8549" stroke-width="8" stroke-dasharray="179 4000" transform="rotate(-32)"/><g stroke="#283038" stroke-width="2"><path d="M-461 0h22M-450-11V11M439 0h22M450-11V11M0-461v22M-11-450h22M0 461v-22M-11 450h22"/><path fill="#ff8549" d="m-391-225 9-9 9 9-9 9z"/></g></svg>';
 for(let i=0;i<50;i++){
  let p='';for(let t=0;t<=190;t++){
   let a=t*2*pi/190,r=29+i*10+Math.cos(4*a+.12*i)*9+Math.sin(9*a+.09*i)*10+Math.sin(3*a)*r0(i)+Math.sin(21*a-i*.13)*3;
   p+=(t?'L':'M')+(231+r*Math.cos(a)*1.15).toFixed(2)+' '+(229+r*Math.sin(a)).toFixed(2)
  }
  traces+='<path d="'+p+'Z"/>'
 }
 function r0(i){return 12+i*.85}
 $('#contour').innerHTML='<svg viewBox="0 0 800 750" stroke="#a5afb3">'+traces+'</svg>'
}
chart();
let current=0,unpacked=false;
const viewer=initViewer();
const two=i=>String(i+1).padStart(2,'0');
$('.tabs').innerHTML=chapters.map((c,i)=>'<button class="tab" data-tab="'+i+'">'+(stills[2*i]?'<img alt="" src="'+stills[2*i]+'">':ico('cube'))+'<span>'+c.name+'<small>'+c.en+'</small></span><b>'+two(i)+'</b></button>').join('');
function choose(n,first=false){
 current=(n+3)%3;const v=chapters[current];
 $('.stage').dataset.view=current;
 $('#copy').innerHTML='<div class="eyebrow"><i class="stripe"></i>'+v.name+'<small>'+v.en+'</small></div><h1 lang="en"><span>'+v.title[0]+'</span><span>'+v.title[1]+'<em></em></span></h1><h2>'+v.tag+(v.wip?`<b>${localise("进行中", "In progress")}</b>`:'')+'</h2><p>'+v.desc+'</p>';
 if(!first&&!stillMode())$('#copy').animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:315,easing:'ease-out'});
 $('#enter').dataset.scene=current;
 $('#count').textContent=$('.bignum').textContent=two(current);
 $$('.tab').forEach((b,i)=>b.setAttribute('aria-pressed',i===current));
 $('#machine').setAttribute('aria-label',v.model+localise('，可拖动旋转', ", drag to rotate"));
 $('#still').alt=v.model+localise('的静态视图', " preview");
 if(!first)viewer.set(current);unpacked=false;paintSplit()
}
function paintSplit(){
 $('#explode').setAttribute('aria-pressed',unpacked);$('#explode span').textContent=unpacked?localise('合拢模型', "Reassemble"):localise('拆解模型', "Explode view");
 $('#keys').innerHTML=unpacked?chapters[current].keys.map((s,i)=>'<button data-layer="'+i+'" class="key"><i>'+two(i)+'</i><span>'+s+'</span></button>').join(''):'';
}
choose(0,true);
$('#explode').onclick=()=>{unpacked=!unpacked;viewer.separate(unpacked);paintSplit()};
$('#restore').onclick=()=>viewer.reset();
const fs=$('#fullscreen');fs.hidden=!document.fullscreenEnabled;
fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{fs.hidden=true}};
document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement;fs.innerHTML=ico(active?'compress':'expand');fs.setAttribute('aria-label',fs.title=active?localise('退出全屏', "Exit full screen"):localise('全屏', "Full screen"))});

const docs=[
 [localise('Go 游戏服务端', "Go game server"),'Go · TCP · Protobuf','game-server',localise('客户端每次只上报移动方向，服务端每 50 毫秒计算一次房间状态，向所有人广播同一份快照。', "Clients send movement directions. The server computes the room state every 50 ms and broadcasts the same snapshot to everyone."),[
 [localise('网关接入', "Gateway"),localise('网关处理 TCP 连接和 Protobuf 消息，通过 Redis 保存登录会话。', "The gateway handles TCP connections and Protobuf messages. Redis stores login sessions.")],
 [localise('房间管理', "Rooms"),localise('大厅负责分配房间，每间容纳 2–8 人。满员时，一帧完整快照约 149 字节。', "The lobby assigns 2–8 players to each room. A snapshot for a full room takes about 149 bytes.")],
 [localise('模拟同步', "Simulation"),localise('用机器人模拟 6,000 个连接时，快照间隔的 P99 为 51.9 毫秒。继续增加到 8,000–10,000 个连接，尾延迟开始明显上升。', "With 6,000 simulated connections, the p99 interval between snapshots was 51.9 ms. Tail latency rose noticeably at 8,000–10,000 connections.")]
 ],[[localise('查看源码', "Source code"),gh+'game-server']],[[0,localise('服务端架构图', "Server architecture")]]],
 [localise('ops-agent','Kubernetes Ops Agent'),'Go · client-go · DeepSeek','ops-agent',localise('我用 Go 写了一个只读排障 Agent。指定一个 Pod，它会查状态、事件和日志，在结论旁标出引用的原文。可以在网页里回看，也能把现场录下来离线重跑。', "I built a read-only Go agent that inspects a Kubernetes pod’s status, events and logs. Each finding links back to the source lines. I can review a session in the browser or replay it offline."),[
 [localise('同名 Pod，两个实例', "One name, two pods"),localise('我在 K3s 里给 Pod 加了一个 init 容器，让它挂载不存在的 ConfigMap。容器卡在 PodInitializing，日志还是空的。Agent 从 FailedMount 事件里找到了缺失的 app-config。', "I had an init container mount a missing ConfigMap in K3s. The pod stayed in PodInitializing with no logs. The agent traced the problem to a FailedMount event naming the missing app-config.")],
 [localise('怎么排除旧告警', "Filtering stale events"),localise('修好配置后，我删掉 Pod，用原来的名字重建。按名称查，旧告警还在。我改用 client-go 按 UID 过滤事件，读完日志再核对一次 UID，防止把两个实例的证据放在一起。', "After fixing the configuration, I recreated the pod under the same name. A name-based query still returned old warnings. I used client-go to filter events by pod UID and checked it again after reading logs.")]
 ],[[localise('查看源码', "Source code"),gh+'ops-agent'],[localise('取证基准', "Benchmark"),gh+'ops-agent/blob/main/docs/bench-clientgo.md'],[localise('模型评测', "Model evaluation"),gh+'ops-agent/blob/main/docs/EXPERIMENT.md']],[[1,localise('K3s 挂载故障与取证流程', "K3s mount failure and evidence collection")]]],
 [localise('跨境自建服', "Game server relay"),localise('网络 · 《幻兽帕鲁》', "Networking · Palworld"),'relay',localise('从悉尼连接广州的服务器时，我把“卡顿”拆成链路丢包、状态同步突发和服务器帧率波动，分别验证。', "Players in Sydney reported lag on a server in Guangzhou. I tested packet loss, bursts of state updates and server frame rate fluctuations separately."),[
 [localise('直连与中转', "Direct vs. relay"),localise('在这次测试中，经香港中转后，往返延迟从 382 毫秒降至 130–175 毫秒，丢包率从 12% 降至 0%。', "In this test, routing traffic through Hong Kong cut round-trip time from 382 ms to 130–175 ms. Packet loss fell from 12% to zero.")]
 ],[[localise('项目仓库', "Repository"),gh+'cross-border-game-relay']]],
 [localise('角色校正评分', "Role-adjusted ratings"),localise('Python · 进行中', "Python · In progress"),'rating',localise('怎样比较承担不同职责的选手？计划控制角色、地图、攻防方和对手强度，估计选手表现比预期高出多少。', "How do you compare players with different responsibilities? I plan to estimate performance relative to expectations for each agent, map, side and opponent."),[
 [localise('当前进度', "Progress"),localise('数据解析已经跑通并完成自洽性检查。大规模采集和建模仍在计划中。', "The parser runs and passes internal consistency checks. Large-scale data collection and modelling are next.")]
 ],[[localise('项目仓库', "Repository"),gh+'valorant-role-adjusted-rating']]],
 [localise('《无畏契约》系统拆解', "VALORANT systems"),localise('系统设计 · 脑图与文档', "System design · Analysis"),'breakdown',localise('从一局里的决策延伸到长期成长，分析设计规则如何影响玩家的行为。', "I traced how the rules shape players’ choices, from split-second decisions within a round to long-term progression."),[
 [localise('队内协作', "Team incentives"),localise('个人评分可以体现贡献，也可能改变队友之间的利益关系。我从团队输赢和个人表现的权重入手，讨论两者怎样平衡。', "Personal scores can recognise individual contributions and change how teammates cooperate. I looked at how the weight of individual performance affects the incentive to win as a team.")],
 [localise('版本回看', "Patch review"),localise('将 2026 年 7 月的拆解与 13.06 版本更新对照，回看英雄成长和表现评分两个方向。', "I revisited the July 2026 analysis after patch 13.06, focusing on agent progression and performance ratings.")]
 ],[],[[2,localise('系统拆解脑图', "System map (ZH)")]]],
 [localise('VCT 职业比赛复盘', "VCT match review"),localise('Python · 进行中', "Python · In progress"),'vct',localise('对照中国战队上海冠军赛首轮输掉的 6 张地图，共 109 个回合，分析人数优势如何转化为回合胜利。', "I reviewed 109 rounds across six maps that Chinese teams lost in the opening round of Champions Shanghai. I measured how often each side converted a player advantage into a win."),[
 [localise('录像回看', "Replay"),localise('先筛选出 26 个取得人数优势却被翻盘的回合。进攻和防守各 13 个，逐回合对照录像。', "I isolated 26 rounds where a Chinese team gained a player advantage and still lost. I reviewed footage for all 13 attacking and 13 defending rounds.")],
 [localise('回合标记', "Round tags"),localise('每个回合用卡片记录双方经济、攻防方和结束方式。配合标签只记录录像中能看到的现象。', "Each round card records the economy, side and outcome. I tagged coordination only when I could see it in the footage.")],
 [localise('数据记录', "Data"),localise('在这批样本里，中方拿到人数优势后赢下 30/56 个回合，对手赢下 77/87 个。两组分母不同，结论限于所选地图。', "Chinese teams won 30 of the 56 rounds in which they had a player advantage. Opponents won 77 of 87. The denominators differ, and the results apply only to these maps.")]
 ],[],[[3,localise('Sunset 站位对照', "Sunset positions (ZH)")],[4,localise('Lotus 站位对照', "Lotus positions (ZH)")]]],
 [localise('战斗手感优化', "Combat timing"),localise('可玩网页原型 · UE5 实测待完成', "Browser prototype · UE5 testing pending"),'ue5-feel',localise('挥刀还差 50 毫秒收招，这时按下闪避，玩家会期待什么？把同一次按键交给两组角色，一组立即丢弃过早输入，另一组允许短暂保留。可以亲自操作，也可以拖动时间轴，复现差异。', "What should happen when you press dodge 50 ms before a sword swing ends? One character drops the early input, while the other can hold it briefly. Try both with the keyboard or scrub the timeline."),[
 [localise('输入缓存', "Input buffer"),localise('攻击持续 500 毫秒。A 组关闭缓存，B 组可选 0 至 200 毫秒。默认在第 450 毫秒按下，A 组留在原地，B 组在第 500 毫秒后撤。', "An attack lasts 500 ms. A has no buffer. B can store an input for 0–200 ms. At the default setting, pressing dodge at 450 ms leaves A in place while B dodges at 500 ms.")],
 [localise('动作衔接', "Transitions"),localise('按 J 攻击，再按 K 闪避。只记录每轮第一次按下，松开不撤销。把窗口设成 50 毫秒，在第 449 和 450 毫秒各试一次，就能看出判定边界。', "Press J to attack and K to dodge. Only the first press counts, even if you release the key. With a 50 ms buffer, try 449 ms and 450 ms to find the boundary.")],
 [localise('反馈时机', "Feedback"),localise('按了却没闪和闪得太晚是两种体验。另一个输入实验台固定按键规则，只改变机械臂响应前的额外等待时间。', "A missed dodge and a late dodge feel different. The latency lab holds the input rules constant and changes the delay before the robotic arm moves.")]
 ],[]]
];
const ext=(txt,url,cls='link')=>'<a class="'+cls+'" href="'+url+'" target="_blank" rel="noopener">'+txt+ico('external')+'</a>';
const zoom=$('#zoom'),vp=$('#viewport'),full=$('#fullimg');
let scale=1,grab;
function resizeGraph(mult=1){
 const x=(vp.scrollLeft+vp.clientWidth/2)/full.clientWidth||.5,y=(vp.scrollTop+vp.clientHeight/2)/full.clientHeight||.5;
 scale=mult===1?1:Math.max(1,Math.min(scale*mult,16));
 full.style.width=Math.round(Math.min(vp.clientWidth,vp.clientHeight*full.naturalWidth/full.naturalHeight)*scale)+'px';
 vp.scrollLeft=full.clientWidth*x-vp.clientWidth/2;vp.scrollTop=full.clientHeight*y-vp.clientHeight/2;
 $('#smaller').disabled=scale===1;$('#larger').disabled=scale>=16;
}
function imageView(id,alt){
 full.alt=alt;zoom.showModal();full.onload=()=>resizeGraph();full.src=graphs[id];if(full.complete)resizeGraph()
}
$('#adapt').onclick=()=>resizeGraph();
$('#larger').onclick=()=>resizeGraph(1.7);
$('#smaller').onclick=()=>resizeGraph(1/1.7);
$('#closeimg').onclick=()=>zoom.close();
zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
vp.addEventListener('wheel',e=>{if(e.ctrlKey||scale===1&&e.deltaY<0){e.preventDefault();resizeGraph(e.deltaY<0?1.2:1/1.2)}},{passive:false});
window.addEventListener('resize',()=>{if(zoom.open)resizeGraph()});
vp.onpointerdown=e=>{if(e.pointerType==='mouse'){e.preventDefault();grab=[e.clientX+vp.scrollLeft,e.clientY+vp.scrollTop];vp.setPointerCapture(e.pointerId)}};
vp.onpointermove=e=>{if(grab){vp.scrollLeft=grab[0]-e.clientX;vp.scrollTop=grab[1]-e.clientY}};
vp.onlostpointercapture=()=>{grab=null};


// station.js
const labs=[
 {en:'SERVER ROOM',title:localise('同步机房', "Server room"),caption:localise('负载升高后，快照还能按时到达吗？', "Do snapshots arrive on time under load?"),desc:localise('同一台机器运行容器和压测机器人。每档预热 5 秒，测量 15 秒，各跑一次。数据用于观察趋势。', "The server and bots shared a host. Each load ran once, with a 5 s warm-up and 15 s of measurement. Use these results to compare trends.")},
 {en:'REVIEW DESK',title:localise('回合复盘室', "Replay desk"),caption:localise('领先几人时，胜率差距最明显？', "When does the win rate gap peak?"),desc:localise('样本来自中方输掉的 6 张地图，共 109 个回合。双方都曾在同一回合领先，因此两组样本不互斥。', "The sample covers 109 rounds on six maps lost by Chinese teams. Both sides can lead at different times in the same round.")},
 {en:'INPUT LAB',title:localise('输入实验台', "Input lab"),caption:localise('同一个按键，延迟多少才感觉得到？', "How much delay can you feel?"),desc:localise('浏览器模拟额外等待时间。设备、显示刷新和浏览器调度都会影响体验。UE5 实测待补充。', "This browser demo adds a delay. Hardware, refresh rate and browser scheduling also affect timing. UE5 tests are still pending.")}
];
const bench=[
 [1000,125,51.2,.61],[2000,250,51.3,1.02],[3000,375,51.3,1.25],[4000,500,51.3,1.31],
 [6000,750,51.9,1.56],[8000,1000,54.8,3],[10000,1250,60.2,8.25]
];
const comparisons=[[[30,56],[77,87]],[[1,18],[10,19]],[[29,38],[67,68]]];
const instrument=newWorldViewer();
let loadIndex=4,reviewIndex=0,inputIndex=1,sampleTimer=0,clearTimer=0,sampleNumber=0;
const benchLink=gh+'game-server/blob/main/docs/BENCHMARK.md';
function segmented(names,select,key){
 return '<div class="segments">'+names.map((t,i)=>'<button data-'+key+'="'+i+'" aria-pressed="'+(select===i)+'">'+t+'</button>').join('')+'</div>'
}
function scope(i){
 if(i===0){
  let [amount,rooms,ping,round]=bench[loadIndex];
  let dots=bench.map(([n,,s])=>[(n-1000)/9000*329+22,114-(s-50)*8.5]);
  return `<div class="readout"><span>${localise("模拟连接 ", "Connections ")}<b>`+amount.toLocaleString('en-US')+'</b></span><small>'+rooms+`${localise(" 个房间", " rooms")}</small></div>`+
   `<svg class="curve" role="img" aria-label="${localise("快照间隔 P99 从 51.2 毫秒上升到 60.2 毫秒", "The p99 snapshot interval rose from 51.2 ms to 60.2 ms")}" viewBox="0 0 370 130"><path class="gridline" d="M22 29H354M22 71H354M22 114H354" stroke-dasharray="4 4"/><text x="21" y="22">60 ms</text><text x="21" y="82">55 ms</text><polyline points="`+dots.map(p=>p.join(',')).join(' ')+'" stroke="currentColor" stroke-width="2.4"/>'+dots.map(([x,y],j)=>'<g data-load="'+j+'" style="cursor:pointer"><circle class="aim" cx="'+x+'" cy="'+y+'" r="15" fill="transparent"/><circle cx="'+x+'" cy="'+y+'" r="'+(j===loadIndex?7:3.5)+'" class="'+(j===loadIndex?'picked':'dot')+'"/></g>').join('')+'</svg>'+
   `<input class="loadRange" type="range" aria-label="${localise("模拟连接数", "Simulated connections")}" min="0" max="6" step="1" value="`+loadIndex+'" aria-valuetext="'+amount+`${localise(" 个连接", " connections")}"><div class="axis"><span>1,000</span><span>10,000</span></div>`+
   `<div class="pair"><span>${localise("快照间隔 P99", "Snapshot p99")}<b>`+ping.toFixed(1)+` ms</b></span><span>${localise("往返延迟 P99", "Ping p99")}<b>`+round.toFixed(2)+' ms</b></span></div>'
 }
 if(i===1){
  let pairs=comparisons[reviewIndex];
  return segmented([localise('全部领先', "All leads"),localise('最多领先 1 人', "+1 only"),localise('领先 2 人以上', "+2 or more")],reviewIndex,'review')+'<div class="comparison">'+pairs.map(([n,d],i)=>{
   let v=Math.round(100*n/d);
   return '<div><span>'+(i?localise('对手', "Rivals"):localise('中方', "China"))+'<small>'+n+' / '+d+`${localise(" 回合", " rounds")}</small></span><b>`+v+'%</b></div><div class="meter"><i style="width:'+v+'%"></i></div>'
  }).join('')+'</div><p class="hint">'+[localise('当一方曾取得人数优势，统计该方最终赢下的回合占比。', "Win rate in rounds where that side held a player advantage at least once."),localise('中方在这 18 个回合中只赢下 1 个。下一步可以结合录像逐回合检查。', "Chinese teams converted just 1 of 18 rounds. These are good candidates for a closer video review."),localise('中方赢下 29 个回合，和对手的差距缩小。两组样本大小不同。', "Chinese teams won 29 rounds. The gap narrowed, though the groups differ in size.")][reviewIndex]+'</p>'
 }
 return segmented(['0 ms','100 ms','200 ms'],inputIndex,'delay')+
 `<div id="timing"><div><span>${localise("输入", "Input")}</span><i></i></div><div><span>${localise("响应", "Response")}</span><i></i></div></div><button id="sample" class="primary cut">`+ico('run')+`${localise("触发一次", "Test")}<span>SPACE</span></button><p id="sampleStatus" class="hint" aria-live="polite">${localise("点按按钮或按空格键，对比输入和响应的时间差。", "Click or press Space to compare input and response times.")}</p>`
}
function updateScope(){
 const region=$('#scope');if(!region)return;
 const focus=document.activeElement;
 const range=focus?.classList.contains('loadRange');
 const click=focus?.dataset.review!==undefined||focus?.dataset.delay!==undefined;
 region.innerHTML=scope(current);instrument.refresh();
 if(range)region.querySelector('input')?.focus({preventScroll:true});
 if(click)region.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
}
function triggerSample(){
 const panel=$('#timing');if(!panel)return;
 clearTimeout(sampleTimer);clearTimeout(clearTimer);
 const wait=inputIndex*100;sampleNumber++;
 panel.classList.remove('output');panel.classList.add('input');
 $('#sampleStatus').textContent=localise('已输入 · 等待响应', "Input received. Waiting for response…");
 const ack=()=>{
  if(!panel.isConnected)return;
  panel.classList.add('output');instrument.hit();
  $('#sampleStatus').textContent=localise('第 ', "Test ")+sampleNumber+localise(' 次 · 设定延迟 ', " · delay ")+wait+localise(' ms，约 ', " ms, about ")+6*inputIndex+localise(' 帧（60 FPS）。', " frames at 60 FPS.");
  clearTimer=setTimeout(()=>panel.classList.remove('input','output'),460)
 };
 if(wait===0)ack();else sampleTimer=setTimeout(ack,wait)
}
function renderLab(i){
 const item=labs[i];
 return '<div class="lab"><div class="labart"><div class="lab-name"><small>0'+(i+1)+'<i></i>'+(siteEN?['NETWORK','VCT ANALYSIS','LATENCY'][i]:item.en)+'</small><h2>'+item.title+'</h2></div><div id="scape"></div><div class="camera"><span>'+ico('drag')+`${localise("拖动旋转", "Drag to rotate")}</span><button id="pauseLab" class="square" aria-label="${localise("暂停场景动画", "Pause animation")}"></button><button class="square" aria-label="${localise("缩小场景", "Zoom out")}" data-z="-0.1">−</button><button class="square" aria-label="${localise("放大场景", "Zoom in")}" data-z="0.1">+</button><button class="square" id="recenter" aria-label="${localise("复位视角", "Reset view")}">`+ico('reset')+'</button></div></div>'+
 '<div class="lab-info"><div class="marker"><i class="stripe"></i>'+[localise('负载测试', "Load test"),localise('人数优势胜率', "Win rate with a lead"),localise('响应模拟', "Response time")][i]+'</div><h3>'+item.caption+'</h3><div id="scope">'+scope(i)+'</div><p class="labnote">'+item.desc+'</p><div class="lablinks"><button class="link" data-doc="'+chapters[i].id+`">${localise("项目详情", "Project details")}`+ico('arrow')+'</button>'+(i===0?ext(localise('原始记录', "Raw data"),benchLink):i===1?fileLink(localise('复盘 PDF', "Report (ZH)"),'VCT执行层复盘.pdf'):ext(localise('试玩闪避对照', "Try the demo"),localise('input-buffer.html','input-buffer-en.html')))+'</div></div></div>'
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-load],button');if(!el)return;
 const {z,load,review,delay}=el.dataset;
 if(z)instrument.zoom(+z);
 if(el.id==='pauseLab')instrument.pause();
 if(el.id==='recenter')instrument.reset();
 if(load!==undefined){loadIndex=+load;updateScope()}
 if(review!==undefined){reviewIndex=+review;updateScope()}
 if(delay!==undefined){inputIndex=+delay;updateScope()}
 if(el.id==='sample')triggerSample()
});
document.addEventListener('input',e=>{
 if(!e.target.matches('.loadRange'))return;
 loadIndex=+e.target.value;
 const temp=document.createElement('div');temp.innerHTML=scope(0);
 for(let selector of ['.readout','.curve','.pair'])$('#scope '+selector).replaceWith(temp.querySelector(selector));
 e.target.setAttribute('aria-valuetext',bench[loadIndex][0]+localise(' 个连接', " connections"));instrument.refresh()
});


// dossiers.js
// Portfolio text, source material and real project links.
const filesCache=new Map();
function hrefFor(name){
 const value=downloads[name];if(!value)return '';
 if(!value.startsWith('data:'))return value;
 if(!filesCache.has(name)){
   let raw=atob(value.substring(value.indexOf(',')+1)),bytes=new Uint8Array(raw.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
   filesCache.set(name,URL.createObjectURL(new Blob([bytes],{type:name.endsWith('.pdf')?'application/pdf':'application/octet-stream'})))
 }
 return filesCache.get(name)
}
function fileLink(txt,name){
 return '<a class="link" href="'+hrefFor(name)+'" download="'+name+`" title="${localise("下载 ", "Download ")}`+name+'">'+txt+ico('download')+'</a>'
}
function viewFile(txt,name){
 return '<a class="link" target="_blank" rel="noopener" href="'+hrefFor(name)+'">'+txt+ico('external')+'</a>'
}
const records=[
 {icon:'cube',subtitle:'GAME SERVER',type:0,q:localise('房间里的 8 名玩家怎样看到同一份状态？', "How do eight players see the same state?"),metrics:[['20 Hz',localise('房间同步频率', "Update rate")],[localise('2–8 人', "2–8"),localise('单个房间', "Players per room")],['149 B',localise('满员快照约占', "Full snapshot")]],more:[
 [localise('压测里的意外', "A burst in the load test"),localise('第一版机器人同时发包，Ping 的 P99 达到 11 毫秒。把发送时间随机错开后，同一指标降至 1.1–1.4 毫秒。发包方式也会影响测量结果。', "My first set of bots sent every packet in sync. Staggering their sends reduced p99 ping time from 11 ms to 1.1–1.4 ms. The load generator itself was shaping the result.")],
 [localise('测试边界', "Test conditions"),localise('在容器内回环测试中，客户端和服务端共用一台 20 线程机器。每个连接档位只测了一次，无法由此推断线上容量。', "The bots and server shared a 20-thread host over container loopback. I ran each load once. This measures local behaviour, not production capacity.")]
 ]},
 {icon:'point',subtitle:'OPS AGENT',type:0,q:localise('Pod 已经重新跑起来了，为什么还能查到挂载失败？', "Why does a healthy pod still show a mount failure?"),metrics:[['600',localise('模拟取证次数', "Simulated trials")],['42.6%',localise('模拟取证 P95 降幅', "Lower p95 latency")],['14',localise('模型对照案例', "Test scenarios")]],more:[
 [localise('并发后，引用不能乱', "Keeping evidence in order"),localise('事件和日志用两个 goroutine 并行读，按请求顺序写入会话。本地模拟 API 延迟，串行和并行各跑 3 轮，每轮 100 次。P95 的中位数从 48.15 ms 降至 27.66 ms，逐次核对了诊断码和原文引用。', "I fetched events and logs in two goroutines, then saved results in request order. With simulated API delays, the median p95 dropped from 48.15 to 27.66 ms over three runs of 100 trials per method. I checked each diagnostic code and citation.")],
 [localise('让模型自己选工具，效果更好吗？', "Should the model choose its tools?"),localise('14 个合成故障，每个跑两轮。只给告警时 DeepSeek 答对 14/28，一次给齐状态、事件和日志后答对 28/28，自己选工具时答对 18/28。我逐条看了这 10 次失败，有 7 次是引用行号出错。这组短样例里，固定取证更合适。', "I ran 14 synthetic incidents twice per strategy. DeepSeek diagnosed 14/28 with alerts alone, 28/28 with status, events and logs supplied, and 18/28 when choosing its own tools. Seven of the ten failures involved incorrect line citations. For these short cases, fetching a fixed set of evidence worked best.")]
 ]},
 {icon:'dial',subtitle:'GAME RELAY',type:0,q:localise('同样是游戏卡顿，问题发生在哪一段？', "Where does the lag come from?"),metrics:[['382 ms',localise('直连 RTT', "Direct RTT")],['130–175 ms',localise('中转 RTT', "Relay RTT")],['0%',localise('测试时中转丢包', "Relay loss")]],more:[
 [localise('分段观察', "Measuring each hop"),localise('测试中，悉尼到香港约 117 毫秒，香港到广州约 11.3 毫秒。分段测量便于定位链路问题。', "Sydney to Hong Kong took about 117 ms and Hong Kong to Guangzhou about 11.3 ms. Measuring each leg helped isolate delays.")],
 [localise('区分症状', "Separating the causes"),localise('一次中转改善只能说明当时的网络路径有影响。快速移动带来的同步突发和服务端帧率波动还要分开看。', "The relay result shows that routing mattered during this test. Bursts from fast player movement and fluctuations in server frame rate still need separate tests.")]
 ]},
 {icon:'layers',subtitle:'ROLE RATING',type:0,q:localise('怎么估计一个选手比同角色的预期表现高多少？', "How far above expectations did a player perform in their role?"),metrics:[['01',localise('数据解析已完成', "Parser built")],['02',localise('规模采集待做', "Collection planned")],['03',localise('统计建模待做', "Model planned")]],more:[
 [localise('角色预期', "Setting a baseline"),localise('先用特工、地图与攻防方解释 ACS 的差异，再看选手的实际表现高于或低于预期多少。', "I plan to model average combat score by agent, map and side, then compare each player’s actual score with the expected value.")],
 [localise('小样本问题', "Small samples"),localise('只打几张图的选手更容易出现极端值。计划引入选手随机效应，再考虑对手强度。数据量足够后才能检验这些假设。', "Extreme scores are more likely with only a few maps. I plan to add player random effects and then account for opponent strength once there is enough data to test these assumptions.")]
 ]},
 {icon:'grid',subtitle:'SYSTEM DESIGN',type:1,q:localise('一套评分和成长规则，会如何改变玩家的选择？', "How do rankings and progression shape player decisions?"),metrics:[['05',localise('分析章节', "Chapters")],['2026.07',localise('初版拆解', "First analysis")],['13.06',localise('回看版本', "Patch reviewed")]],more:[
 [localise('长期成长', "Long-term goals"),localise('解锁内容逐渐集齐后，通用货币的消耗会变少。熟练度、展示和赛季表现能否为长期玩家提供新的目标，是我关注的问题。', "As players unlock more content, they have fewer reasons to spend free currency. Could mastery, cosmetic showcases and seasonal performance give them new goals?")],
 [localise('拆解材料', "Reading guide"),localise('文字版沿着脑图的五个主分支展开，保留层级关系。可以在页面内阅读，也可以下载 PDF 和 XMind 源文件。', "The article follows the five main branches of my system map. The original PDF and XMind files are available in Chinese.")]
 ]},
 {icon:'point',subtitle:'VCT REVIEW',type:1,q:localise('人数领先的回合为什么会输掉？', "Why do teams lose rounds when they outnumber opponents?"),metrics:[['06',localise('样本地图', "Maps")],['109',localise('总回合', "Rounds")],['26',localise('优势后失利', "Leads lost")]],more:[
 [localise('再拆一层', "Splitting the sample"),localise('中方最多领先一人时赢下 1/18，至少领先两人时赢下 29/38。合并来看，整体胜率会掩盖两组之间的差异。', "Chinese teams won 1/18 rounds with a peak advantage of one player and 29/38 with a lead of two or more. The overall rate hides that gap.")],
 [localise('样本边界', "Limits of the data"),localise('样本只包括 EDG、XLG、TYLOO 输掉的 6 张地图。结果用来挑选值得回看的回合，不能直接推广到所有比赛。', "The sample includes only six maps lost by EDG, XLG and TYLOO. I use it to select rounds for review. Other matches may show different patterns.")]
 ]},
 {icon:'lab',subtitle:'INPUT LAB',type:2,q:localise('提前按下的闪避，应该保留多久？', "How long should the game remember an early dodge?"),metrics:[['500 ms',localise('收招时刻', "Recovery ends")],['05',localise('缓存档位', "Buffer settings")],['03',localise('延迟档位', "Delay settings")]],more:[
 [localise('哪种情况容易误触？', "When does a dodge feel accidental?"),localise('第 320 毫秒的输入会被 200 毫秒窗口保留。如果玩家随后改变主意，收招时仍会自动闪避。测试时需要同时观察漏接和非预期闪避。', "A 200 ms buffer keeps an input at 320 ms. If a player changes their mind, the character still dodges at recovery. I track both missed and unwanted dodges.")],
 [localise('实现与后续验证', "Implementation and next steps"),localise('网页用 JavaScript 和 Canvas 模拟两个角色，开发中使用了 AI 辅助。下一步将在 UE5 固定动作与机位，分别记录输入、动画启动和位移的时间，再比较不同帧率下的手感。', "I used JavaScript and Canvas with AI coding assistance. In UE5 I plan to fix the camera and animation, time the input, animation start and movement separately, and compare frame rates.")]
 ]}
];
function library(){
 return `<div class="archive"><div class="overline"><i class="stripe"></i>PROJECT INDEX &nbsp; / &nbsp; 07</div><div class="archive-title"><h2>${localise("全部作品", "All projects")}<span>.</span></h2><div class="filters">`+[localise('全部', "All"),localise('工程开发', "Engineering"),localise('射击策划', "FPS design"),localise('战斗策划', "Combat")].map((v,i)=>'<button data-filter="'+i+'">'+v+'</button>').join('')+'</div></div>'+
 '<div id="shelf">'+docs.map(([title,tech],i)=>'<button class="row" data-doc="'+i+'"><small>'+two(i)+'</small><i>'+ico(records[i].icon)+'</i><span><b>'+title+'</b><small>'+records[i].subtitle+'</small></span><em>'+tech+'</em>'+ico('arrow')+'</button>').join('')+'</div></div>'
}
function libraryFilter(key){
 const n=[1,2,3].includes(+key)?+key:0;
 $$('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.filter)===n));
 $$('#shelf button').forEach((el,i)=>el.hidden=n!==0&&records[i].type!==n-1)
}
function localLinks(n){
 switch(n){
 case 0:return ext(localise('压测报告', "Load tests"),benchLink);
 case 4:return `<button class="link" data-to="read">${localise("在线阅读", "Read analysis")}`+ico('arrow')+'</button>'+fileLink(localise('拆解 PDF', "PDF (ZH)"),'无畏契约系统拆解.pdf')+fileLink(localise('XMind','XMind (ZH)'),'无畏契约系统拆解.xmind')+(siteEN?'':fileLink('系统策划简历','杨雨霖-系统策划-2027届.pdf'));
 case 5:return viewFile(localise('查看报告', "View report (ZH)"),'VCT执行层复盘.pdf')+fileLink(localise('复盘 PDF', "Report (ZH)"),'VCT执行层复盘.pdf');
 case 6:return ext(localise('试玩闪避对照', "Try the demo"),localise('input-buffer.html','input-buffer-en.html'))+(siteEN?'':fileLink('技术策划简历','杨雨霖-技术策划-2027届.pdf')+fileLink('战斗策划简历','杨雨霖-简历-战斗策划.pdf'));
 default:return ''
 }
}
function gallery(images){
 return images.length?'<div class="graphs">'+images.map(([id,alt])=>'<button data-img="'+id+`" aria-label="${localise("放大", "Enlarge ")}`+alt+'"><img alt="'+alt+'" src="'+graphs[id]+'"><small>'+alt+ico('expand')+'</small></button>').join('')+'</div>':''
}
function dossier(n,anchor){
 const [name,tech,,desc,notes,links,images=[]]=docs[n],r=records[n],k=r.type,mainID=chapters[k].id===n;
 const item=mainID?n===0?localise('查看压测曲线', "Explore load tests"):n===5?localise('比较回合数据', "Compare rounds"):localise('体验输入延迟', "Try input lag"):localise('返回展台', "Back to showcase");
 let blocks=[...notes,...r.more].map(([h,t],j)=>'<article class="'+(j===Number(anchor)?'focus':'')+'"><h3><small>'+two(j)+'</small>'+h+'</h3><p>'+t+'</p></article>').join('');
 let sideImage=mainID?landscapes[k]:stills[k*2+1];
 return '<div class="dossier"><div class="crumb"><button data-action="all">'+ico('grid')+`${localise("全部作品", "All projects")}</button><i>/</i><b>`+two(n)+' &nbsp; '+r.subtitle+'</b></div>'+
  '<div class="docGrid"><div class="project-main"><div class="overline"><i class="stripe"></i>'+tech+'</div><h2>'+name+'</h2><h3>'+r.q+'</h3><p class="dek">'+desc+'</p>'+
  '<div class="links">'+links.map(([title,href])=>ext(title,href)).join('')+localLinks(n)+'</div><div class="readings">'+r.metrics.map(([v,t])=>'<span><strong>'+v+'</strong>'+t+'</span>').join('')+'</div>'+
  '<div class="story">'+blocks+'</div>'+gallery(images)+'</div>'+
  '<div class="detail-side"><div class="photo-plate"><small>'+chapters[k].en+' &nbsp; / &nbsp; 0'+(k+1)+'</small><img alt="" src="'+sideImage+'"><button class="primary cut" data-to="'+(mainID?'lab/':'show/')+k+'">'+item+ico('arrow')+'</button></div>'+
  `<div class="also"><span>${localise("同方向作品", "Related projects")}</span>`+records.map((v,j)=>v.type===k&&j!==n?'<button data-doc="'+j+'">'+docs[j][0]+ico('arrow')+'</button>':'').join('')+(k===2?`<button data-to="profile">${localise("个人档案与简历", "Profile & CV")}`+ico('user')+'</button>':'')+'</div></div></div>'+
  '<div class="paging"><button data-doc="'+((n+6)%7)+'">'+ico('arrow')+`${localise("上一篇", "Previous")}</button><button data-to="show/`+k+`">${localise("项目展台", "Showcase")}</button><button data-doc="`+((n+1)%7)+`">${localise("下一篇", "Next")}`+ico('arrow')+'</button></div></div>'
}
function reader(){
 const headings=[...reading.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map(m=>m[1]);
 return '<div class="dossier"><div class="crumb"><button data-doc="4">'+ico('folder')+`${localise("系统拆解", "Systems")}</button><i>/</i>${localise("文字版", "Article")}</div><div class="reader"><div class="toc"><b>${localise("章节目录", "Contents")}</b>`+headings.map((h,i)=>'<button data-section="'+i+'">'+h+'</button>').join('')+`</div><div class="longread"><h2>${localise("《无畏契约》系统拆解", "VALORANT systems")}</h2>`+reading+`<button data-doc="4" class="primary cut">${localise("返回项目", "Back to project")}`+ico('arrow')+'</button></div></div></div>'
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;
 if(b.dataset.filter!==undefined){libraryFilter(b.dataset.filter);history.replaceState(null,'','#/all/'+b.dataset.filter);syncLanguageLinks()}
 if(b.dataset.section!==undefined)$$('.longread h2[id]')[+b.dataset.section].scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
})


// devices.js
function saved(key,def=''){try{return localStorage.getItem('yy-'+key)||def}catch{return def}}
function save(key,v){try{localStorage.setItem('yy-'+key,v)}catch{}}
let tipTimer;
function tip(msg){const t=$('#toast');clearTimeout(tipTimer);t.textContent=msg;t.classList.add('on');tipTimer=setTimeout(()=>t.classList.remove('on'),1850)}
function applyTheme(mode){
 const active=mode==='dark',b=$('#theme');
 document.documentElement.dataset.theme=mode;
 $('meta[name=theme-color]').content=active?'#091627':'#f4f7fb';
 b.innerHTML=ico(active?'sun':'moon');b.setAttribute('aria-label',b.title=(active?localise('切换日间模式', "Switch to light mode"):localise('切换夜间模式', "Switch to dark mode"))+' (D)');
 instrument.update()
}
function toggleTheme(){
 const mode=document.documentElement.dataset.theme==='dark'?'light':'dark';save('theme',mode);applyTheme(mode);orbital.theme()
}
$('#theme').onclick=toggleTheme;applyTheme(saved('theme','light'));
function profile(){
 const resumes=siteEN ? [['Hong Kong · Full-time',graduateCV]] : [
  ['后端 · Agent 寒假实习','杨雨霖-简历-合并.pdf'],
  [localise('战斗策划', "Combat"),'杨雨霖-简历-战斗策划.pdf'],
  ['系统策划','杨雨霖-系统策划-2027届.pdf'],
  ['技术策划','杨雨霖-技术策划-2027届.pdf']
 ];
 const address=siteEN ? 'a74983104@gmail.com' : 'z5527083@ad.unsw.edu.au';
 return '<div class="profile"><div class="rig"><div class="badge-bg">YY</div><div class="sling"><b>YULIN &nbsp; / &nbsp; YANG</b></div><div class="holder">'+
 `<button id="idcard" aria-label="${localise("翻转个人工作证", "Flip ID card")}" aria-pressed="false"><span class="face front"><span class="perforation"></span>`+
 '<span class="serial"><span>YY &nbsp; / &nbsp; PORTFOLIO</span><b>01</b></span><span class="blackprint"><img draggable="false" alt="" src="'+cover+'">'+ico('brand')+'</span>'+
 `<strong>${localise("杨雨霖", "Yulin Yang")}</strong><span class="roman">${siteEN?"ENGINEERING":"YULIN YANG"}</span><span class="card-rule"></span><span class="barcode"></span><span class="bottom-label">UNSW SYDNEY</span></span>`+
 '<span class="face rear"><span class="perforation"></span><span class="serial"><span>DEVELOPER &nbsp; / &nbsp; DESIGNER</span><b>02</b></span>'+
 `<strong>YULIN<br>YANG.</strong><span class="idlines">${localise("01　工程开发", "01   Engineering")}<br>${localise("02　射击策划", "02   FPS design")}<br>${localise("03　战斗策划", "03   Combat")}</span>`+
 '<span class="idmail">'+address+'</span><span class="barcode"></span><span class="bottom-label">PORTFOLIO</span></span></button></div>'+
 '<button id="turnBadge">'+ico('flip')+`${localise("点击翻面 · 拖动工作证", "Click to flip or drag the badge")}</button></div>`+
 `<div class="bio"><div class="overline"><i class="stripe"></i>PERSONAL PROFILE</div><h2>${localise("杨雨霖", "Yulin Yang")}<em></em></h2><b>${siteEN?"SOFTWARE ENGINEER":"YULIN YANG"}</b>`+
 `<p>${localise("新南威尔士大学（UNSW Sydney）计算机科学本科，预计 2027 年 9 月授予学位。", "I study Computer Science at UNSW Sydney and expect to graduate in September 2027. I’m looking for a full-time software engineering role in Hong Kong.")}</p>`+
 `<p>${localise("我用 Go 写游戏服务端和 Kubernetes 排障 Agent，也做射击游戏系统拆解和职业比赛复盘。最近在研究玩家按下按钮之后，动作和反馈怎样衔接。", "I build multiplayer servers and Kubernetes diagnostic tools in Go. I also analyse competitive shooters and prototype how games respond to player input.")}</p>`+
 '<p>'+localise('我向 K8sGPT 提交了临时容器配置误报的修复和两项回归测试，也在 K3s 上复测了社区的挂载故障修复。', "I submitted a fix and two regression tests for a ConfigMap false positive in K8sGPT. I also tested a contributor’s fix for a missed mount error on K3s.")+'</p>'+
 '<div class="links">'+ext('K8sGPT PR #2014','https://github.com/k8sgpt-ai/k8sgpt/pull/2014')+ext(localise('K3s 复测记录','K3s test results'),'https://github.com/k8sgpt-ai/k8sgpt/issues/2012#issuecomment-7865093579')+'</div>'+
 `<h3>${localise("简历", "CV")}</h3><div class="resume-row">`+resumes.map(([t,file])=>{
  return '<div><span>'+t+' <small>PDF</small></span>'+viewFile(localise('打开', "Open"),file)+fileLink(localise('下载', "Download"),file)+'</div>'
 }).join('')+`</div><h3>${localise("联系", "Contact")}</h3><div class="reach"><a href="mailto:`+address+'">'+address+`</a><button id="copymail" title="${localise("复制邮箱", "Copy email")}" aria-label="${localise("复制邮箱", "Copy email")}">`+ico('copy-icon')+'</button>'+ext('GitHub',gh,'gh')+'</div></div></div>'
}
function badge(){
 const card=$('#idcard'),grip=$('.holder'),rig=$('.rig');
 let p=null,dragged=false,flipped=false;
 const turn=()=>{flipped=!flipped;card.setAttribute('aria-pressed',flipped)};
 card.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;dragged=false;p=[e.pointerId,e.clientX,e.clientY];
  card.setPointerCapture(e.pointerId);rig.classList.add('pulled')
 });
 card.addEventListener('pointermove',e=>{
  if(!p||p[0]!==e.pointerId)return;
  const x=e.clientX-p[1],y=e.clientY-p[2];if(Math.hypot(x,y)>5)dragged=true;
  if(!dragged)return;
  const clamp=T.MathUtils.clamp;
  rig.style.setProperty('--roll',clamp(-x*.11,-16,16)+'deg');
  rig.style.setProperty('--pull',clamp(y*.33,-24,42)+'px');
 });
 card.onlostpointercapture=()=>{
  p=null;rig.classList.remove('pulled');rig.style.removeProperty('--roll');rig.style.removeProperty('--pull')
 };
 card.onclick=e=>{if(!dragged||e.detail===0)turn();dragged=false};
 $('#turnBadge').onclick=turn;
 $('#copymail').onclick=async()=>{
  const email=$('.reach a').textContent;
  try{await navigator.clipboard.writeText(email);tip(localise('邮箱已复制', "Email copied"))}
  catch{const r=document.createRange();r.selectNodeContents($('.reach a'));getSelection().removeAllRanges();getSelection().addRange(r);tip(localise('邮箱已选中，可直接复制', "Email selected. Copy it now."))}
 }
}
const sectors=[
 [localise('项目展台', "Showcase"),localise('SHOWCASE','3D VIEW'),'cube','show'],[localise('同步机房', "Server"),'NETWORK','layers','lab/0'],[localise('回合复盘室', "Replay"),localise('REVIEW','VCT'),'point','lab/1'],
 [localise('输入实验台', "Input lab"),localise('INPUT','TIMING'),'lab','lab/2'],[localise('全部作品', "Projects"),'INDEX','grid','all'],[localise('个人档案', "Profile"),localise('PROFILE','CV'),'user','profile']
];
let selected=0;
function polar(angle,r){const a=angle*pi/180;return [Math.sin(a)*r,-Math.cos(a)*r]}
function makeDial(){
 const graph=$('#sectors');
 let marks='<defs><linearGradient id="plate" x1="10%" y1="8%" x2="51%" y2="90%"><stop stop-color="var(--surface)"/><stop offset=".68" stop-color="var(--wash)"/><stop offset=".69" stop-color="var(--vellum)"/><stop offset="1" stop-color="var(--wash)"/></linearGradient><linearGradient id="gold"><stop stop-color="#ff8549"/><stop offset=".66" stop-color="#ffab72"/><stop offset="1" stop-color="#ff8549"/></linearGradient></defs>';
 for(let r of [137,143,163,166,172,201,257,265,281,295])marks+='<circle r="'+r+'" stroke="currentColor" opacity=".51" stroke-width=".68"/>';
 for(let i=0;i<180;i++)marks+='<g transform="rotate('+i*2+')" stroke="currentColor" opacity=".76" stroke-width="'+(i%5?.72:1.4)+'"><path d="M0-289v'+(i%5?5:13)+'M0-161v'+(i%5?4:9)+'"/></g>';
 for(let i=0;i<6;i++){
  const a=i*60-28.6,b=i*60+28.6,d='M'+polar(a+2.6,264)+'A264 264 0 0 1 '+polar(b-2.6,264)+' L'+polar(b,254)+' L'+polar(b,190)+' L'+polar(b-3.8,179)+'A179 179 0 0 0 '+polar(a+3.8,179)+' L'+polar(a,190)+' L'+polar(a,254)+'Z';
  let ticks='';
  for(let k=-13;k<=13;k++)ticks+='<path d="M0 -258 v'+(k%5?4:9)+'" transform="rotate('+k*1.75+')" />';
  marks+='<g class="blade" data-sector="'+i+'"><path class="underside" transform="translate(0 4)" d="'+d+'"/><path d="'+d+'" class="segment"/><g transform="rotate('+i*60+')" class="etch">'+ticks+'<circle cx="-66" cy="-187" r="2.1"/><circle cx="66" cy="-187" r="2.1"/><path d="M-5-181h10l-5-6Z"/></g></g>'
 }
 graph.innerHTML=marks+'<g id="needle"><path d="M-5-147h10l3-10v-12l-8-8-8 8v12Z" stroke="#141b20" stroke-width="1" fill="#ff8549"/></g>';
 $('#dialnames').innerHTML=sectors.map(([name,,icon],i)=>{
   const [x,y]=polar(i*60,36.2);
   return '<button style="left:'+(50+x)+'%;top:'+(50+y)+'%" data-sector="'+i+'">'+ico(icon)+'<span>'+name+'</span><small>0'+(i+1)+' / '+sectors[i][1]+'</small></button>'
 }).join('');
 const ring=$('.dialwrap');
 ring.onpointerover=e=>{const g=e.target.closest('[data-sector]');if(g&&e.pointerType!=='touch')selectSector(+g.dataset.sector)};
 ring.onclick=e=>{const g=e.target.closest('[data-sector]');if(g){selectSector(+g.dataset.sector);confirmSector()}};
 $('#hub').onclick=confirmSector;
 $('#hideWheel').onclick=()=>$('#wheel').close();
 $('#wheel').onclick=e=>{if(e.target===$('#wheel'))$('#wheel').close()};
 $('#wheel').onwheel=e=>{e.preventDefault();if(Math.abs(e.deltaY)>10&&performance.now()-(ring._step||0)>150){ring._step=performance.now();selectSector(selected+Math.sign(e.deltaY),true)}};
 $('#openWheel').onclick=openWheel
}
function selectSector(n,focus=false){
 const v=(n+6)%6;
 selected=v;
 $$('[data-sector]').forEach(el=>el.classList.toggle('hot',+el.dataset.sector===selected));
 const [name,sub]=sectors[selected];
 $('#needle').style.transform='rotate('+selected*60+'deg)';
 const art=selected===0?stills[2*current]:selected===5?cover:selected===4?stills[1]:landscapes[selected-1];
 $('#hub').innerHTML='<img alt="" src="'+art+'"><b>'+name+'</b><em>'+sub+'</em>';
 if(focus)$('#hub').focus({preventScroll:true})
}
function openWheel(){
 selectSector(screenId==='lab'?current+1:['show','orbit'].includes(screenId)?0:screenId==='profile'?5:4);
 wheel.showModal();$('#hub').focus({preventScroll:true})
}
function confirmSector(){go(selected?sectors[selected][3]:'show/'+current)}
makeDial();


// sound.js
// Flight audio uses one Web Audio graph. All motion cues follow the same
// normalized position as the camera, including a reversal during approach.
function createFlightAudio(){
 let context,white,master,effects,room,engine,drive,wind,engineFilter,lead,octave,pan,reflect;
 let rest=0,moving=false,prev=0,zone=0,engaged=false,unavailable=false;
 let enabled=saved('sound','on')==='on';
 function change(param,n,t=.032){param.setTargetAtTime(n,context.currentTime,t)}
 function gain(out,level=1){
  const node=context.createGain();node.gain.value=level;node.connect(out);return node
 }
 function stereo(out,x){
  if(!context.createStereoPanner)return gain(out);
  const node=context.createStereoPanner();node.pan.value=x;node.connect(out);return node
 }
 function filter(out,mode,hz,q){
  const f=context.createBiquadFilter();f.type=mode;f.frequency.value=hz;f.Q.value=q;f.connect(out);return f
 }
 function osc(out,f,type='sine'){
  const n=context.createOscillator();n.type=type;n.frequency.value=f;n.connect(out);n.start();return n
 }
 function noise(out,offset){
  const s=context.createBufferSource();s.buffer=white;s.loop=true;s.connect(out);s.start(0,offset);return s
 }
 function pulse(out,rate,width){const mod=gain(out,width);osc(mod,rate)}
 function build(){
  context=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  const limiter=context.createDynamicsCompressor();
  limiter.threshold.value=-13;limiter.ratio.value=5;limiter.knee.value=7;limiter.attack.value=.005;limiter.release.value=.19;
  limiter.connect(context.destination);
  master=gain(filter(limiter,'highpass',34,.67),0);
  effects=gain(master,.66);
  // A dark early reflection, without a long reverb tail over the next event.
  const echo=context.createDelay(.5);echo.delayTime.value=.093;
  echo.connect(filter(gain(effects,.156),'lowpass',1850,.45));
  room=gain(effects);room.connect(echo);
  reflect=echo;
  white=context.createBuffer(1,context.sampleRate*3,context.sampleRate);
  const samples=white.getChannelData(0);
  let seed=9377;
  for(let i=0;i<samples.length;i++){seed=(1664525*seed+1013904223)>>>0;samples[i]=seed/2147483648-1}
  // Throttle and pan are smoothed across rendering frames.
  pan=stereo(effects,0);engine=gain(pan,0);
  drive=gain(engine,.135);pulse(drive.gain,13.9,.009);
  lead=osc(drive,63,'triangle');octave=osc(gain(drive,.45),129);
  osc(gain(drive,.325),51);osc(gain(drive,.17),147.3);
  engineFilter=filter(gain(engine,.76),'lowpass',280,.93);
  noise(engineFilter,.46);
  wind=filter(gain(engine,.14),'bandpass',763,.79);noise(wind,1.29);
 }
 function unlock(){
  if(!enabled||unavailable||document.hidden)return;
  try{
   clearTimeout(rest);
   if(!context)build();
   change(master.gain,.88,.019);
   if(context.state!=='running')context.resume().catch(()=>{});
   engaged=true
  }catch{unavailable=true;enabled=false;paint();tip(localise('此浏览器暂时无法播放音效', "Sound is unavailable in this browser"))}
 }
 function playable(){return enabled&&engaged&&context&&!document.hidden}
 function envelope(out,at,peak,attack,len,x){
  const g=gain(stereo(out,x),0);
  g.gain.setValueAtTime(0,at);
  g.gain.linearRampToValueAtTime(peak,at+attack);
  g.gain.exponentialRampToValueAtTime(.00001,at+len);
  return g
 }
 function note(a,b,level,len,delay=0,x=0,type='sine',attack=.008){
  const start=context.currentTime+delay,s=context.createOscillator();s.type=type;
  s.frequency.setValueAtTime(a,start);s.frequency.exponentialRampToValueAtTime(b,start+len*.68);
  s.connect(envelope(room,start,level,attack,len,x));s.start(start);s.stop(start+len+.01)
 }
 function airJet(a,b,level,len,delay,x,attack=.014,q=.78){
  const at=context.currentTime+delay;
  const f=filter(envelope(room,at,level,attack,len,x),'bandpass',a,q);
  f.frequency.exponentialRampToValueAtTime(b,at+len*.79);
  const src=context.createBufferSource();src.buffer=white;src.connect(f);
  src.start(at,Math.random());src.stop(at+len+.01)
 }
 function bolt(x,d=0,power=1){
  airJet(2770,620,.52*power,.096,d,x,.002);
  note(141,46,.31*power,.347,d,x,'sine',.003);
  note(426,249,.053*power,.245,d+.003,x,'triangle',.002);
  note(1121,1103,.035*power,.339,d,x,'sine',.001);
  note(2638,2626,.019*power,.201,d+.003,x,'sine',.002);
  airJet(369,123,.298*power,.273,d+.024,x,.006,2.1)
 }
 function seal(open){
  airJet(open?1030:2550,open?3170:546,.228,.72,0,-.13,.039);
  note(open?143:287,open?356:123,.095,.507,.016,.21,'triangle',.072);
  airJet(447,170,.26,.595,.03,.16,.055)
 }
 function tick(p){
  if(!moving)return;
  const f=p>prev,old=prev;prev=p;
  if(!playable()||p===old)return;
  const cross=n=>f?old<n&&p>=n:old>n&&p<=n;
  const level=Math.max(0,Math.min(1,p/.114,(.38-p)/.202));
  const rpm=52+level*36+Math.min(1,p/.2)*9;
  change(engine.gain,level*(f?1:.82),.039);
  change(lead.frequency,rpm);change(octave.frequency,2.027*rpm);
  change(engineFilter.frequency,120+level*430);change(wind.frequency,390+level*910);
  if(pan.pan)change(pan.pan,.55-Math.min(1,p/.39)*.91);
  if(cross(.073)){
   airJet(f?190:770,f?770:144,.25,.68,0,.43,.095);
   if(f)note(124,485,.042,.94,0,.39,'sine',.29)
  }
  if(cross(.249)){
   airJet(f?2040:361,f?280:1340,.207,.57,0,.19,.042);
   note(f?206:61,f?51:284,.105,.715,0,-.09,'triangle',.05)
  }
  if(cross(.39))bolt(-.36,0,f?.95:.64);
  if(cross(.428)){
   bolt(-.08,0,.65);bolt(.19,.061,.48);
   if(f){
    const pitch=[587.33,659.26,783.99][zone];
    note(pitch,pitch,.083,.39,.113);note(pitch*1.5,pitch*1.5,.057,.52,.205)
   }else airJet(1827,442,.31,.38,.042,.11)
  }
  if(cross(.541)){
   airJet(f?245:1060,f?1060:245,.313,.537,0,0,.092);
   note(f?67:138,f?138:67,.081,.468,0,0,'sine',.101)
  }
  if(cross(.68))bolt(.13,0,.45);
  if(cross(f?.721:.808))seal(f);
  if(cross(f?.815:.719)){bolt(-.49,0,.47);bolt(.49,.025,.4)}
  if(cross(.887)){
   airJet(f?664:181,f?170:801,.229,.57,0,.09,.09);
   note(f?126:49,f?47:173,.101,.57,0,.09,'sine',.103)
  }
 }
 function quietAfter(delay){
  clearTimeout(rest);
  rest=setTimeout(()=>{
   if(context&&(!moving||!enabled||document.hidden))context.suspend().catch(()=>{})
  },delay)
 }
 function resetCues(){
  if(!context)return;
  const old=room;
  change(old.gain,0,.012);change(engine.gain,0,.016);
  setTimeout(()=>old.disconnect(),185);
  room=gain(effects);room.connect(reflect)
 }
 function stop(){
  if(!moving)return;
  moving=false;resetCues();quietAfter(350)
 }
 function start(p,id){
  stop();prev=p;zone=id;moving=true;unlock()
 }
 // A touch transition has no flight path. Use only a short latch click.
 function touchDock(){
  unlock();if(!playable())return;
  bolt(0,0,.39);quietAfter(480)
 }
 function paint(){
  for(const b of $$('#sound,[data-flight-sound]')){
   b.innerHTML=ico(enabled?'volume':'mute');
   b.title=enabled?localise('关闭飞船音效 (M)', "Mute flight audio (M)"):localise('开启飞船音效 (M)', "Enable flight audio (M)");
   b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',enabled)
  }
 }
 function toggle(){
  enabled=!enabled;
  if(!enabled){
   if(context){change(master.gain,0,.009);resetCues();quietAfter(265)}
  }else if(moving)unlock();
  paint();save('sound',enabled?'on':'off');
  if(!unavailable)tip(enabled?localise('飞船音效已开启', "Flight audio on"):localise('飞船音效已关闭', "Flight audio off"))
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('#sound,[data-flight-sound]'))toggle();
  else if(e.target.closest('[data-to^="bay/"],.return-orbit')){
   // Unlock audio within the user gesture, before hash navigation starts.
   unlock();if(!moving)quietAfter(1100)
  }
 },true);
 document.addEventListener('keydown',e=>{
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!e.target.matches('input,textarea,select')&&e.key.toLowerCase()==='m')toggle()
 });
 document.addEventListener('visibilitychange',()=>{
  if(!context)return;
  if(document.hidden){
   resetCues();change(master.gain,0,.009);quietAfter(200)
  }else if(moving)unlock()
 });
 paint();
 return {tick,start,stop,touchDock,paint}
}
const flightAudio=createFlightAudio();



// cabin.js
// A flight takes place in two coordinate systems. The hatch has a radius of one
// metre inside the station and .36 model units on the exterior ring.
const bays=[
 [localise('联机压测舱', "Load test"),'NETWORK',localise('Go 游戏服务端 · 实测记录', "Go game server · Benchmarks"),localise('不同连接数下，服务器还能每 50 毫秒发一次快照吗？', "Can the server send snapshots every 50 ms as more clients connect?")],
 [localise('对局分析舱', "Match review"),'ANALYSIS',localise('VCT 比赛分析 · 109 回合', "VCT analysis · 109 rounds"),localise('中方拿到几个人的优势，赢下回合的把握才更大？', "How did the size of a lead affect win rates?")],
 [localise('输入测试舱', "Input lab"),'INPUT',localise('按键响应 · 浏览器模拟', "Input delay · Browser demo"),localise('选好延迟，点击测试。按下去多久能看到机械臂动作？', "Pick a delay and run the test. How soon does the arm move?")]
];
const bayMode=()=>document.documentElement.dataset.theme==='dark';
const glow=c=>new T.MeshBasicMaterial({color:c});
const ion=glow(0x78efff),signal=glow(0xff9a5e),tube=glow(0xf3ffff);
function annulus(g,a,b,z,c,n=80){
 const o=mesh(g,geo(['flange',a,b,n].join('|'),()=>new T.RingGeometry(a,b,n)),c,0,0,z);
 o.castShadow=false;return o
}
function swivel(g,i,n,z=0){let k=group(g,0,0,z);k.rotation.z=i*2*pi/n;return k}
function lockAssembly(){
 const unit=new T.Group(),body=group(unit),locks=group(unit),panels=[],numbers=[];
 annulus(body,.954,1.566,0,carbon);annulus(body,.975,1.41,.02,steel);
 annulus(body,1.112,1.384,.049,paper);annulus(body,1.224,1.262,.052,lemon);
 rim(body,alloy,0,0,.038,1.402,.032);rim(body,steel,0,0,.013,1.474,.027);
 rim(body,dark,0,0,.085,.985,.052);rim(body,lemon,0,0,.122,.982,.018);
 for(let i=0;i<24;i++){
  let o=swivel(body,i,24);
  bolt(o,0,1.31,.059,'z',.035);
  if(i%3===0){
   block(o,carbon,0,1.439,.053,.273,.122,.09,.02);
   block(o,i%6?yellowLamp:tube,0,1.434,.104,.188,.031,.015)
  }else block(o,steel,0,1.168,.057,.031,.099,.015)
 }
 for(let i=0;i<12;i++){
  const m=swivel(locks,i,12,.073);
  block(m,alloy,0,1.068,0,.506,.089,.054,.01);
  block(m,i%3?paper:lemon,0,1.068,.036,.41,.078,.04,.009);
  block(m,i%2?dark:signal,0,1.068,.065,.232,.028,.02)
 }
 for(let s of [-1,1]){
  const side=group(unit,0,0,0);panels.push(side);
  const face=mesh(side,geo('sliding-'+s,()=>new T.CircleGeometry(1.02,48,s<0?pi/2:-pi/2,pi)),s<0?paper:shell,0,0,0);
  face.castShadow=false;
  block(side,rubber,.019*s,0,.012,.039,1.968,.036);
  block(side,lemon,.067*s,0,.026,.055,1.937,.045);
  block(side,carbon,.127*s,0,.013,.022,1.89,.023);
  for(let j of [-1,1]){
   block(side,alloy,.405*s,j*.468,.008,.52,.023,.015);
   block(side,steel,.34*s,j*.578,.012,.311,.082,.025);
   block(side,dark,.34*s,j*.578,.028,.248,.038,.018);
   bolt(side,s*.594,.391*j,.008,'z',.022)
  }
  block(side,carbon,.756*s,0,.021,.127,.587,.05,.024);
  block(side,lemon,.745*s,0,.058,.083,.398,.054,.013);
  block(side,steel,.745*s,0,.092,.037,.245,.018);
  if(s===1){
   hatch(side,.402,-.239,.04,.407,.083);
   const tag=label(side,'YL  /  LAB',.4,.212,.043,.391,.071);tag.renderOrder=2;
   block(side,dark,.402,0,.025,.448,.195,.048,.01);
   for(let j=0;j<4;j++)block(side,j===3?tube:signal,.27+j*.089,0,.054,.059,.106,.017)
  }else{
   for(let j=0;j<3;j++)numbers.push(label(side,two(j),-.403,.05,.02,.415,.328));
   label(side,'BAY',-.396,-.215,.02,.243,.079)
  }
 }
 batch(body);batch(locks);
 return {unit,set(id,open,spin){
   numbers.forEach((x,i)=>x.visible=i===id);locks.rotation.z=spin*pi*.25;
   panels.forEach((p,i)=>{
    p.position.x=(i?1:-1)*1.01*open;
    p.position.z=-.134*Math.min(1,open*7);
    p.visible=open<.999
   })
 }}
}
function connector(hall){
 const g=group(hall);
 // The inside of the nose seal frames the door immediately behind the visor.
 annulus(g,1.465,10,-.057,0x102038);
 annulus(g,1.491,1.737,-.012,alloy);
 rim(g,ion,0,0,.008,1.532,.014);rim(g,steel,0,0,.02,1.708,.044);
 for(let i=0;i<24;i++){
  const section=swivel(g,i,24);
  block(section,0x20354b,0,2.273,.04,.472,1.037,.166,.039);
  block(section,i%3?alloy:paper,0,1.835,.143,.372,.089,.076,.013);
  if(i%3===0){
   block(section,carbon,0,2.286,.146,.177,.672,.086,.036);
   block(section,ion,0,2.247,.194,.046,.481,.022);
  }
 }
 // Station-side passage beyond the door.
 for(let j=0;j<12;j++){
  let k=swivel(g,j,12);
  block(k,carbon,0,1.121,-1.82,.639,.164,3.72);
  block(k,alloy,0,1.037,-1.82,.497,.091,3.72);
  for(let i=0;i<5;i++){
   let z=-.38-i*.724;
   block(k,(j+i)%3?shell:paper,0,.991,z,.458,.051,.682);
   block(k,steel,0,.96,z,.042,.014,.605);
   for(let s of [-1,1]){
    block(k,dark,.193*s,.958,z,.048,.025,.581);
    block(k,j%3===0?signal:j%3===1?tube:ion,.193*s,.943,z,.027,.018,.447)
   }
  }
  for(let i=0;i<4;i++){
   let z=-.726-i*.724;
   block(k,carbon,0,.928,z,.528,.107,.139);
   block(k,i===2?lemon:steel,0,.875,z,.487,.043,.093);
   block(k,tube,0,.851,z,.266,.017,.054)
  }
 }
 for(let i=0;i<5;i++){
  const z=-.034-i*.72;
  annulus(g,.897,1.129,z,i===4?lemon:carbon,48);
  rim(g,alloy,0,0,z,.921,.056);rim(g,i%2?ion:yellowLamp,0,0,z+.039,.899,.014)
 }
 batch(g)
}
function opaquePaint(name,w,h,draw){
 const m=ink(name,w,h,draw,true);m.transparent=false;m.depthWrite=true;return m
}
function bayDisplay(id){
 const step=[loadIndex,reviewIndex,inputIndex][id];
 return opaquePaint('station-feed-'+id+'-'+step,1200,540,(c,w,h)=>{
  const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#142737');bg.addColorStop(1,'#08131d');c.fillStyle=bg;c.fillRect(0,0,w,h);
  const gold='#ffab72',white='#eff9fb',sky='#8aeaff',mid='#99b7ca';
  const rect=(x,y,a,b,c1)=>{c.fillStyle=c1;c.fillRect(x,y,a,b)};
  const print=(t,x,y,r,col=white,face='Arial')=>{c.fillStyle=col;c.font='bold '+r+'px '+face+', "Microsoft YaHei", sans-serif';c.fillText(t,x,y)};
  for(let i=0;i<22;i++)rect(0,24*i,w,1,'#658fa814');
  for(let i=0;i<50;i++)rect(24*i,0,1,h,'#658fa814');
  rect(39,38,15,32,gold);print(['SERVER   /   20 Hz','VCT    /    109 ROUNDS','INPUT   /   TRIAL'][id],77,69,36);
  print('YL–01   /   BAY '+two(id),826,65,29,mid,'Consolas');
  rect(38,101,1120,2,'#4c657a');
  if(!id){
   const [amount,rooms,ping,rtt]=bench[step];
   print(localise('快照间隔  P99', "Snapshot p99"),42,170,33,mid);print(ping.toFixed(1),32,299,128,gold);print('ms',310,298,46);
   print(amount.toLocaleString('en-US')+localise(' 连接', " clients"),42,396,52);print(rooms+localise(' 房间    /    RTT ', " rooms    /    RTT ")+rtt+' ms',43,475,28,mid);
   const vals=bench.map(([k,,v])=>[502+(k-1000)*.071,414-(v-50)*23]);
   for(let i=0;i<6;i++)rect(479,163+51*i,670,2,'#536a7c');
   c.lineWidth=6;c.strokeStyle=sky;c.beginPath();for(let [x,y] of vals)c.lineTo(x,y);c.stroke();
   vals.forEach(([x,y],i)=>{if(i===step)rect(x-2,y,4,436-y,gold);c.fillStyle=i===step?gold:sky;c.beginPath();c.arc(x,y,i===step?17:9,0,pi*2);c.fill()});
   print('1K',486,475,31,mid);print('10K',1086,475,31,mid)
  }else if(id===1){
   print([localise('取得人数优势后的胜率', "Win rate with a lead"),localise('最多领先 1 人时的胜率', "Win rate with a one-player lead"),localise('至少领先 2 人时的胜率', "Win rate with a lead of two or more")][step],42,175,43);
   comparisons[step].forEach(([n,d],j)=>{
    let x=46+j*577,f=Math.round(n/d*100),col=j?sky:gold;
    print(j?localise('对手', "Rivals"):localise('中方', "China"),x,251,36,mid);print(f+'%',x-6,374,113,col);print(n+' / '+d+localise(' 回合', " rounds"),x+264,366,siteEN?26:34);
    rect(x,425,482,38,'#293d4c');rect(x,425,f*4.82,38,col)
   })
  }else{
   print(localise('额外延迟', "Added delay"),46,182,36,mid);print(step*100+' ms',38,321,110,gold);print(localise('约 ', "About ")+step*6+localise(' 帧   /   60 FPS', " frames   /   60 FPS"),47,453,34);
   for(let i=0;i<16;i++)rect(554+i*38,164,2,283,'#3b546d');
   for(let j=0;j<2;j++){
    let x=585+j*step*228,y=heightFor(j);
    print(j?localise('响应', "Response"):localise('按下', "Press"),siteEN?420:476,y-8,siteEN?23:31,mid);rect(546,y,596,4,'#6b8796');rect(x,y-75,58,80,j?gold:sky);rect(x+27,y-54,3,107,j?gold:sky)
   }
   function heightFor(j){return 244+j*157}
  }
 })
}
function cabinBody(room){
 const g=group(room),bin=0x34414d;
 // Rear glazing is transparent. The same Earth backdrop can be seen through it.
 for(let sign of [-1,1]){
  const p=group(g,0,0,-10.2);p.rotation.z=sign<0?pi:0;
  block(p,bin,0,2.955,.21,11.7,.44,11.82);
  for(let j=0;j<12;j++){
   let z=5.34-j*.937;
   for(let ix=-3;ix<=3;ix++)block(p,sign>0?paper:alloy,1.32*ix,2.695,z,1.301,.093,.9);
   for(let s of [-1,1]){
    block(p,carbon,s*1.978,2.608,z,.28,.14,.918);
    block(p,sign===1?tube:signal,s*1.978,2.53,z,.167,.035,.847);
    block(p,steel,s*2.863,2.62,z,.45,.221,.911);
    block(p,dark,s*2.863,2.48,z,.283,.085,.713)
   }
  }
  block(g,bin,sign*5.01,.1,-10,.44,6,13);
  for(let j=0;j<6;j++){
    let s=group(g,sign*4.604,0,-5.23-1.7*j);s.rotation.y=-sign*pi/2;
    block(s,shell,0,0,0,1.667,5.03,.246);
    block(s,carbon,0,.42,.153,1.366,2.33,.084);
    block(s,steel,0,.42,.217,1.271,2.19,.084);
    for(let t of [-1,1]){
     block(s,carbon,t*.75,0,.238,.135,5.284,.208);
     block(s,tube,t*.75,1.06,.349,.075,1.884,.021);
     block(s,lemon,t*.75,-.979,.356,.137,.281,.023)
    }
  }
 }
 block(g,bin,0,-1.745,-13.8,11,3.4,1.85);
 block(g,carbon,0,2.607,-13.108,10.5,.704,.74);
 for(let y of [0,2.46]){
  block(g,alloy,0,y,-12.97,10.23,.27,.412);
  block(g,paper,0,y,-12.72,9.8,.134,.215);
  block(g,tube,0,y+.055,-12.582,7.31,.033,.046)
 }
 for(let j=-2;j<=2;j++){
  block(g,carbon,j*2.09,1.06,-12.942,.177,2.28,.205);
  block(g,shell,j*2.09,1.06,-12.787,.073,2.06,.155)
 }
 // Angled structural supports at each side of the panoramic window.
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let a=group(g,0,0,-11.714+2.78*j);
   const corner=group(a,s*3.82,1.89,0);corner.rotation.z=pi/4*s;
   block(corner,carbon,0,0,0,.6,2.75,.52);
   block(corner,shell,-s*.202,0,.142,.204,2.674,.482);
   block(corner,lemon,-s*.199,.61,.391,.227,.445,.033);
   block(corner,tube,-s*.323,-.45,.146,.028,1.44,.14);
   block(a,dark,s*4.367,-.754,0,.59,3.61,.51);
   block(a,shell,s*4.17,-.68,.058,.248,3.75,.599);
   block(a,lemon,s*4.16,.251,.37,.289,.482,.048);
   block(a,carbon,0,2.581,0,6.74,.409,.459);
   block(a,paper,0,2.529,.196,6.267,.268,.338);
   block(a,tube,0,2.331,.098,4.31,.053,.234)
  }
 }
 // A console running along the sill, with vented lower cabinets.
 for(let j=-3;j<=3;j++){
  let o=group(g,j*1.227,-1.395,-11.94);
  block(o,shell,0,0,0,1.196,2.647,1.662);
  block(o,dark,0,.474,.838,.985,1.264,.122);
  for(let i=0;i<10;i++)block(o,steel,0,-.076+i*.124,.935,.895,.08,.094);
  block(o,lemon,0,-.427,.881,1.167,.204,.141)
 }
 batch(g)
}
function footShadow(g,x,y,z,w,h){
 const shadow=ink('contact-shadow',256,256,c=>{
   const v=c.createRadialGradient(128,128,10,128,128,128);
   v.addColorStop(0,'#000b15d8');v.addColorStop(.5,'#010b1599');v.addColorStop(1,'#010b1500');
   c.fillStyle=v;c.fillRect(0,0,256,256)
 },true);
 return decal(g,shadow,x,y,z,w,h,'top')
}
function workstation(room,id){
 const root=group(room),g=group(root),trim=[lemon,0xff7037,lemon][id];
 // Local centreline looks down -Z. The user stops 4.6 m from the centre screen.
 const desk=group(g,0,-1.16,-8.71);
 root.position.y=-.09;
 block(desk,carbon,0,-.264,0,8.01,.467,2.32,.064);
 block(desk,steel,0,.021,0,8.145,.179,2.526,.053);
 block(desk,shell,0,.132,0,8.082,.124,2.464,.041);
 block(desk,dark,0,-.067,1.239,7.846,.155,.092);
 block(desk,trim,0,-.065,1.291,7.481,.041,.024);
 footShadow(desk,0,.198,-.762,5.329,2.31);
 footShadow(desk,0,.199,.697,2.55,1.06);
 for(let s of [-1,1]){
  footShadow(desk,s*2.897,.198,-.364,3.01,2.429);
  footShadow(desk,s*1.319,.199,.539,1.81,1.217);
  block(desk,steel,s*1.961,.206,.676,.046,.038,1.045);
  block(desk,carbon,s*1.961,.217,.133,.141,.063,.249);
  block(desk,lemon,s*1.961,.211,1.169,.137,.044,.104);
  bolt(desk,s*1.961,.259,.137,'y',.036)
 }
 for(let s of [-1,1]){
  block(desk,alloy,s*1.711,-.97,.218,.33,1.724,1.883,.067);
  block(desk,carbon,s*1.711,-.872,1.171,.219,1.154,.066);
  block(desk,trim,s*1.711,-.663,1.21,.176,.447,.046);
  const pad=group(desk,s*1.342,.244,.476);pad.rotation.x=.195;
  block(pad,carbon,0,0,0,.957,.196,.915,.041);
  for(let i=0;i<10;i++)for(let k=0;k<4;k++)block(pad,(i===9||i===3&&k===3)?trim:steel,-.388+.086*i,.12,-.315+k*.202,.066,.047,.17);
  for(let j=0;j<3;j++){
   const lever=group(desk,s*(2.289+j*.253),.224,.391);
   block(lever,dark,0,0,0,.189,.082,.836);
   block(lever,steel,0,.051,0,.023,.037,.741);
   block(lever,j===1?lemon:paper,0,.102,.211-j*.182,.172,.101,.13)
  }
 }
 const monitor=group(g,0,.18,-9.542);
 block(monitor,steel,0,-.818,-.317,.766,.638,.225);
 block(monitor,carbon,0,-1.096,-.173,1.497,.099,.931,.036);
 block(monitor,carbon,0,0,0,3.557,1.762,.284,.099);
 block(monitor,paper,0,0,.05,3.612,1.726,.223,.059);
 block(monitor,dark,0,0,.155,3.449,1.599,.06,.025);
 const panel=decal(root,bayDisplay(id),0,.18,-9.347,3.314,1.491);
 for(let i=0;i<5;i++)block(monitor,i===0?ion:alloy,1.166+i*.104,-.827,.17,.066,.021,.009);
 label(monitor,'YL–01',-1.48,-.822,.174,.268,.041);
 for(let s of [-1,1]){
  block(monitor,lemon,1.76*s,.451,.17,.068,.486,.023);
  block(monitor,steel,1.76*s,-.32,.17,.068,.5,.023);
  const side=group(g,s*2.912,-.076,-9.215);side.rotation.y=-s*.449;
  if(id===0){
   block(side,carbon,0,.126,-.081,1.689,2.484,1.105,.065);
   for(let i=0;i<6;i++){
    const row=group(side,0,-.79+i*.361,.493);
    block(row,i===5?lemon:paper,0,0,0,1.599,.323,.143,.025);
    block(row,dark,.056,0,.086,1.308,.266,.05);
    for(let j=0;j<18;j++)block(row,alloy,-.526+j*.043,0,.122,.021,.188,.032);
    for(let j=0;j<4;j++)block(row,(i+j)%3?ion:signal,.341+j*.082,0,.125,.041,.092,.036);
    bolt(row,-.694,.013,.079,'z',.045)
   }
   for(let t of [-1,1])block(side,steel,.819*t,.152,.498,.079,2.476,.1)
  }else{
   block(side,steel,0,-.574,0,.227,.769,.253);
   block(side,carbon,0,-.863,.029,.964,.159,.705,.022);
   block(side,dark,0,.315,0,1.826,1.201,.189,.053);
   block(side,steel,0,.31,.096,1.752,1.126,.042);
   const aux=opaquePaint('aux'+id+s,640,410,(c,w,h)=>{
    c.fillStyle='#10212c';c.fillRect(0,0,w,h);c.fillStyle='#effaff';c.font='bold 31px Consolas';
    c.fillText(id===1?(s<0?'R01–R06   /   MAPS':'ROUND REVIEW'):(s<0?'INPUT   /   LOG':'RESPONSE   /   LOG'),31,52);
    if(id===1&&s===1){
     c.fillStyle='#ffab72';c.font='bold 158px Arial';c.fillText('26',42,247);c.font='bold 61px Arial';c.fillStyle='#cbeafb';c.fillText('/ 109',254,244);
     c.font='bold 36px Microsoft YaHei';c.fillText(localise('取得优势后被翻盘', "Rounds lost after leading"),42,334)
    }else if(id===1){
     c.font='bold 38px Microsoft YaHei';
     c.fillText(localise('被翻盘的回合', "Leads lost"),31,142);
     for(let j=0;j<2;j++){
      c.fillStyle=j?'#85e7fc':'#ffab72';c.fillText((j?localise('防守', "Defence"):localise('进攻', "Attack"))+'   13',32,236+91*j,206);
      for(let i=0;i<13;i++)c.fillRect(252+i*26,199+j*91,18,43)
     }
    }else{
     c.strokeStyle='#33576a';for(let i=0;i<12;i++)c.strokeRect(36+48*i,91,48,253);
     c.lineWidth=8;c.strokeStyle=s<0?'#8cefff':'#ffab72';c.beginPath();
     for(let j=0;j<4;j++){let x=34+j*140+(s>0?34:0);c.lineTo(x,299);c.lineTo(x+27,299);c.lineTo(x+27,152);c.lineTo(x+65,152);c.lineTo(x+65,299)}c.stroke()
    }
   });
   decal(side,aux,0,.31,.125,1.68,1.042);
   block(side,trim,.786,-.263,.123,.177,.046,.042);
   if(id===1){
    for(let i=0;i<3;i++){
     block(side,carbon,0,-.694+i*.218,.371,1.669,.19,.37,.021);
     for(let j=0;j<13;j++)block(side,(i+j)%4===0?signal:steel,-.69+j*.114,-.696+i*.218,.572,.061,.079,.054)
    }
   }
  }
 }
 let arm,knob;
 if(id===2){
  const base=group(g,0,-.972,-8.18);
  disc(base,carbon,0,.044,.265,.457,.112,'y');disc(base,steel,0,.13,.265,.412,.084,'y');
  knob=group(root,0,-.765,-7.915);disc(knob,lemon,0,0,0,.273,.131,'y');
  block(base,carbon,-.749,.266,0,.163,.662,.204,.043);
  block(base,lemon,-.755,.336,0,.179,.384,.219,.032);
  arm=group(root,-.748,-.382,-7.915);
  block(arm,carbon,.013,.011,-.116,.284,.19,.337,.04);
  block(arm,lemon,.389,0,0,.811,.139,.191,.041);
  block(arm,carbon,.349,0,.089,.436,.045,.033);
  disc(arm,steel,0,0,.024,.139,.224);
  disc(arm,carbon,0,0,.161,.074,.083);
  disc(arm,carbon,.748,-.122,0,.077,.213,'y')
 }else{
  const pad=group(g,0,-.911,-8.026);pad.rotation.x=.217;
  block(pad,carbon,0,0,0,1.585,.135,.727,.034);
  for(let j=0;j<5;j++)for(let k=0;k<15;k++)block(pad,(k===0||k===14)&&j===2?lemon:j===4?steel:paper,-.686+k*.098,.09,-.247+j*.123,.084,.051,.1)
 }
 batch(g);
 return {root,refresh(){panel.material=bayDisplay(id)},pose(lift){if(!arm)return;arm.rotation.z=-.234*lift;knob.position.y=-.765-.049*lift}}
}


// shuttle.js
// Swept delta spaceplane. The nose seal is at z=0. The skin is closed at the tail.
function makeShuttle(scene){
 const ship=group(scene),body=group(ship),latches=group(ship),drive=group(ship);
 const white=0xf6f9ff,slate=0x223653,ceramic=0xd7e3f0,trim=0x526884;
 const lamp=glow(0xff9051),jet=glow(0x83dfff),core=glow(0xeaffff);
 // Elliptical cross sections [station, half width, half height, centre height].
 function loft(parent,color,sections,n=32){
  const vertices=[],uv=[],indices=[];
  sections.forEach(([z,w,h,y=0],k)=>{
   for(let i=0;i<=n;i++){
    const a=2*pi*i/n;
    vertices.push(w*Math.sin(a),y-h*Math.cos(a),z);
    uv.push(i/n,k/(sections.length-1));
    if(i<n&&k){
     const p=(k-1)*(n+1)+i;
     indices.push(p,p+1,p+n+1,p+1,p+n+2,p+n+1)
    }
   }
  });
  const skin=new T.BufferGeometry();
  skin.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  skin.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  skin.setIndex(indices);skin.computeVertexNormals();mesh(parent,skin,color,0,0,0)
 }
 // Mirror actual triangle outlines to keep winding correct in instanced geometry.
 function plate(parent,shape,thick,c,y=0){
  const outline=new T.Shape(shape.map(([x,z])=>new T.Vector2(x,-z)));
  const poly=new T.ExtrudeGeometry(outline,{depth:thick,bevelEnabled:true,bevelSegments:1,bevelSize:.006,bevelThickness:.006});
  const m=mesh(parent,poly,c,0,y,0);m.rotation.x=-pi/2;return m
 }
 // Smooth ceramic hull, inset navy keel and a sealed, tapered tail.
 loft(body,slate,[[.21,.32,.32],[.68,.37,.36],[1.46,.474,.392],[2.66,.59,.382],[3.28,.553,.331],[4.02,.354,.232],[4.45,.17,.111],[4.48,0,0]]);
 loft(body,white,[[.32,.35,.31,.03],[.59,.377,.286,.085],[1.31,.462,.31,.111],[2.19,.577,.327,.113],[2.85,.597,.311,.103],[3.69,.458,.242,.07],[4.19,.299,.162,.041],[4.447,.177,.086,.021]]);
 loft(body,slate,[[4.37,.209,.131],[4.49,.176,.118],[4.51,0,0]]);
 // The shape of the forward glazing is also the camera target on approach.
 const glass=ink('visor',512,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(135,0,357,25);
  for(const [at,c] of [[0,'#183654'],[.17,'#25527f'],[.28,'#77bbdb'],[.296,'#b7e2ff'],[.312,'#326c98'],[.39,'#194369'],[.72,'#071934'],[.92,'#183353'],[1,'#619bbf']])g.addColorStop(at,c);
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#101e32';ctx.fillRect(0,0,141,h);ctx.fillRect(360,0,152,h);
  ctx.fillRect(0,0,w,14);ctx.fillRect(0,h-17,w,17);
  ctx.fillStyle='#94cdea';ctx.fillRect(168,32,2,111);
  ctx.fillStyle='#d7f2ff5e';ctx.fillRect(165,32,2,169);
  ctx.fillStyle='#090f24';ctx.fillRect(0,54,w,5);
  ctx.fillStyle='#d6f7ff';ctx.fillRect(148,50,23,2);ctx.fillRect(327,50,23,2)
 },true);
 glass.transparent=false;glass.depthWrite=true;
 loft(body,glass,[[.353,.129,.121,.224],[.438,.198,.162,.253],[.64,.299,.239,.301],[.94,.371,.303,.326],[1.18,.39,.308,.333],[1.441,.395,.291,.337],[1.68,.366,.247,.338],[1.901,.327,.191,.348],[1.926,.293,.139,.345]],64);
 loft(body,white,[[1.897,.328,.194,.348],[2.019,.322,.171,.343],[2.478,.248,.1,.352],[2.933,.181,.096,.311],[3.24,.01,.018,.35]]);
 for(let i=0;i<6;i++)block(body,slate,0,.44-i*.006,2.56+.063*i,.244-i*.012,.014,.031).rotation.x=.10;
 // Extend the four small capture claws around the raised pressure ring.
 for(const [z,r,d,c] of [[.04,.381,.08,slate],[.095,.39,.035,lamp],[.18,.34,.148,alloy],[.27,.366,.044,trim],[.323,.367,.069,lemon],[.39,.36,.068,white]]){
  disc(body,c,0,0,z,r,d,'z',40)
 }
 rim(body,steel,0,0,.145,.345,.018);rim(body,steel,0,0,.214,.345,.018);
 for(let j=0;j<4;j++){
  const a=swivel(latches,j,4);
  block(a,trim,0,.425,.205,.119,.08,.521,.022);
  block(a,white,0,.464,.102,.146,.074,.216,.016);
  block(a,slate,0,.45,.016,.142,.108,.063,.015);
  block(a,lamp,0,.503,.087,.079,.014,.075)
 }
 for(const s of [-1,1]){
  const wing=group(body,0,-.08,0);
  const panel=(points,c,y,h)=>plate(wing,points.map(([x,z])=>[s*x,z]),h,c,y);
  panel([[.329,.862],[.549,1.288],[.957,2.349],[1.847,4.147],[1.804,4.314],[1.189,4.114],[.21,3.91]],slate,.002,.104);
  panel([[.39,1.091],[.534,1.402],[.916,2.361],[1.78,4.113],[1.127,3.94],[.259,3.699]],white,.113,.046);
  panel([[.926,2.487],[1.093,2.811],[1.501,4.027],[1.212,3.951]],lemon,.173,.013);
  panel([[1.129,2.92],[1.182,3.016],[1.526,4.047],[1.487,4.031]],slate,.175,.011);
  panel([[1.061,3.946],[1.767,4.147],[1.788,4.264],[1.004,4.07]],ceramic,.114,.015);
  block(wing,s>0?ion:glow(0xff6240),s*1.815,.06,4.205,.039,.05,.171,.015);
  const fin=group(wing,s*.852,.169,.071);fin.rotation.z=s*1.115;
  const vane=(points,c,y,h)=>plate(fin,points.map(([x,z])=>[s*x,z]),h,c,y);
  vane([[0,3.011],[.682,4.035],[.736,4.431],[0,3.948]],slate,0,.056);
  vane([[.039,3.145],[.649,4.051],[.689,4.338],[.033,3.908]],white,.069,.014);
  vane([[.519,3.863],[.665,4.061],[.696,4.353],[.549,4.261]],lemon,.098,.014);
  // Two flush inlets feed slim, separate variable-length exhausts.
  const motor=group(body,s*.668,-.026,0);
  loft(motor,slate,[[1.926,0,0],[2.08,.185,.154],[2.788,.286,.233],[3.76,.276,.209],[4.033,.233,.181],[4.088,0,0]]);
  loft(motor,ceramic,[[1.942,.025,.031,.077],[2.145,.214,.192,.04],[2.844,.282,.229,.048],[3.656,.269,.204,.044],[3.875,.238,.176,.021],[3.905,.083,.114]]);
  for(const [z,r,d,c] of [[3.945,.238,.086,lemon],[4.047,.226,.15,slate],[4.163,.224,.092,alloy],[4.27,.201,.162,dark],[4.361,.206,.036,trim],[4.387,.163,.027,jet],[4.405,.115,.021,core]])disc(motor,c,0,0,z,r,d,'z',32);
  for(let i=0;i<12;i++)block(swivel(motor,i,12),steel,0,.199,4.26,.032,.019,.144);
  for(let i=0;i<5;i++)block(motor,slate,0,.257-i*.002,3.221+i*.071,.193,.015,.031).rotation.x=.034;
  block(body,slate,s*.449,.144,1.695,.117,.184,1.392,.052).rotation.y=.136*s;
  block(body,lemon,s*.472,.21,1.748,.092,.087,1.187,.037).rotation.y=.135*s;
  block(body,ion,s*.416,.256,1.356,.044,.014,.221).rotation.y=.135*s;
  const flare=group(drive,s*.668,-.026,4.425);
  const gas=ink('jet',16,128,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,0,h);
   grad.addColorStop(0,'#23bfff00');grad.addColorStop(.45,'#32cfff55');
   grad.addColorStop(.81,'#62eeffbd');grad.addColorStop(1,'#dcffff');
   c.fillStyle=grad;c.fillRect(0,0,w,h)
  },true);
  gas.blending=T.AdditiveBlending;
  const flame=mesh(flare,geo('exhaust',()=>new T.ConeGeometry(.119,1,24,1,true)),gas,0,0,.496);
  flame.rotation.x=pi/2;
  const halo=ink('plume',128,128,c=>{
   const r=c.createRadialGradient(64,64,0,64,64,64);
   r.addColorStop(0,'#ffffff');r.addColorStop(.26,'#9dfaffb8');r.addColorStop(.55,'#29d9ff46');r.addColorStop(1,'#00afff00');
   c.fillStyle=r;c.fillRect(0,0,128,128)
  },true);
  const aura=new T.Sprite(new T.SpriteMaterial({map:halo.map,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  aura.position.z=.064;aura.scale.set(.96,.96,1);flare.add(aura)
 }
 const mark=label(body,'Y U L I N',0,.521,2.107,.433,.132,'#0e2540','top');mark.rotation.x+=.134;
 const badge=ink('wings',320,320,c=>{
  c.fillStyle='#142840';c.beginPath();c.moveTo(16,26);c.lineTo(96,26);c.lineTo(160,132);c.lineTo(224,26);c.lineTo(304,26);c.lineTo(200,189);c.lineTo(200,292);c.lineTo(120,292);c.lineTo(120,189);c.fill();
  c.fillStyle='#ff6828';c.beginPath();c.moveTo(121,26);c.lineTo(199,26);c.lineTo(160,92);c.fill()
 });
 decal(body,badge,0,.348,3.536,.321,.42,'top').rotation.x+=.138;
 for(let s of [-1,1]){
  const trim=block(body,lemon,s*.238,.268,3.46,.043,.024,.569,.007);
  trim.rotation.x=.159;trim.rotation.y=-s*.117
 }
 batch(body);batch(latches);
 ship.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=false});
 const idleAim=new T.Quaternion(),idleCentre=new T.Vector3();
 const up=new T.Vector3(.06,.52,1),origin=new T.Vector3(),tail=new T.Vector3(.83,-.515,.289);
 const rest=new T.Matrix4().lookAt(tail,origin,up),localRoll=new T.Quaternion();
 const axis=new T.Vector3(0,0,1);
 idleAim.setFromRotationMatrix(rest);
 let docked=false;
 function thrust(power,clamp){
  drive.children.forEach(pod=>{pod.scale.z=.014+power*1.43;pod.children[1].material.opacity=.17+power*.82});
  const on=clamp>.72;
  if(on!==docked){docked=on;lamp.color.setHex(on?0x44ffd6:0xff9a5e)}
  latches.position.z=.114-.212*clamp;
  latches.rotation.z=clamp*.15
 }
 function idle(cam,tm){
  const w=2*cam.right/cam.zoom,h=2*cam.top/cam.zoom;
  idleCentre.set(w*.25+Math.sin(tm*.00048)*.111,-Math.min(h*.302,w*.299)+Math.sin(tm*.00091)*.106,12.5);
  ship.quaternion.copy(idleAim).multiply(localRoll.setFromAxisAngle(axis,.097+Math.sin(tm*.00064)*.043));
  ship.position.set(0,0,-2.31).applyQuaternion(ship.quaternion).add(idleCentre);
  thrust(.28+.044*Math.sin(tm*.006),0)
 }
 return {ship,idle,thrust,idleCentre}
}


// passage.js
// Both directions use the same flight path. Coordinates are relative to the
// selected hatch. Forward glazing joins the exterior view to the selected airlock.
function stationPassage({gl,scene,rig,cam,canvas,wrap,courier,resume}){
 const host=$('#landing'),hud=$('#passage'),cabin=$('#cabin'),track=$('.tracker'),log=$('.travel-log');
 const hullCam=new T.PerspectiveCamera(),innerCam=new T.PerspectiveCamera();
 const inner=new T.Scene(),bank=[],lock=lockAssembly();
 const {ship}=courier;
 const launch=new T.Vector3(),launchAim=new T.Quaternion(),sidePose=new T.Quaternion();
 const normal=new T.Vector3(),rollQ=new T.Quaternion(),turnQ=new T.Quaternion();
 const axisY=new T.Vector3(0,1,0),axisZ=new T.Vector3(0,0,1);
 let swing=0;
 const dome=new T.HemisphereLight(0xe5f3ff,0x9eaeb7,1.66);
 const key=new T.DirectionalLight(0xfff7eb,2.16);key.position.set(-4,7,4);
 const rimLight=new T.DirectionalLight(0xa8dfff,1.81);rimLight.position.set(5,1,-3);
 inner.add(dome,key,rimLight);
 const homePose=new T.Quaternion();
 const pt=new T.Vector3();
 let active=false,index=0,pos=0,forward=true,raf=0,prev,built=false,tunnel=false,selected;
 let width,height,lens,cx,cy,startX,startY,initial,roll,anchor,tag='',rewind=false;
 let innerFrame=0,pressTime=-1,delayHandle=0;
 const ease=x=>x*x*(3-2*x);
 const t=(a,b,v=pos)=>ease(T.MathUtils.clamp((v-a)/(b-a),0,1));
 function projection(camera,dist,zoom,x,y){
  camera.fov=2*Math.atan(height/(2*zoom))*180/pi;
  // A near-orthographic starting view needs a tight depth range to keep
  // the thin solar-cell laminates and hull decals separated.
  camera.near=Math.max(.032,dist-17);camera.far=dist+36;
  camera.setViewOffset(width,height,width/2-x,height/2-y,width,height)
 }
 function mountBay(id){
  if(!built){cabinBody(inner);built=true}
  if(!bank[id])bank[id]=workstation(inner,id);
  bank.forEach((r,n)=>r.root.visible=n===id);bank[id].refresh();bank[id].pose(0)
 }
 function display(){
  const [name,en,project,desc]=bays[index];
  let choices=[['1,000','6,000','10,000'],[localise('全部', "All"),localise('最多 1 人', "+1 only"),localise('至少 2 人', "+2 or more")],['0 ms','100 ms','200 ms']][index];
  let buttons=choices.map((s,j)=>'<button data-test="'+j+'">'+s+'</button>').join('');
  cabin.innerHTML='<div class="bay-head"><button class="return-orbit" data-to="orbit">'+ico('arrow')+`${localise("返回空间站", "Station")}</button><div class="bay-title"><i>`+two(index)+'</i><h2>'+name+'</h2><span>'+en+`</span></div><div class="inside-actions">${document.querySelector("header .locale").outerHTML}<button data-flight-sound aria-label="${localise("飞船音效", "Flight audio")}"></button><button class="inside-nav">`+ico('dial')+`${localise("导航", "Menu")}</button></div></div>`+
   '<div class="desk-controls"><div class="purpose"><b>'+project+'</b><p>'+desc+'</p></div>'+
   '<div class="trial"><div class="choices" role="group" aria-label="'+[localise('连接数', "Connections"),localise('人数优势', "Player advantage"),localise('延迟', "Delay")][index]+'">'+buttons+'</div>'+
   (index===2?'<button class="strike">'+ico('run')+`${localise("测试", "Test")}</button>`:'')+'<output aria-live="polite"></output></div>'+
   '<button class="primary cut inspect-bay" data-to="show/'+index+`">${localise("项目展台", "Showcase")}`+ico('arrow')+'</button></div>';
  flightAudio.paint();
  $('.inside-nav').onclick=openWheel;
  $$('#cabin [data-test]').forEach((b,n)=>b.onclick=()=>{
    if(index===0)loadIndex=[0,4,6][n];
    else if(index===1)reviewIndex=n;
    else inputIndex=n;
    clearPress();update();draw()
  });
  if(index===2)$('.strike').onclick=sample;
  update()
 }
 function update(){
  const sel=[loadIndex,reviewIndex,inputIndex][index];
  $$('#cabin [data-test]').forEach((b,i)=>b.setAttribute('aria-pressed',sel===(index===0?[0,4,6][i]:i)));
  const out=$('#cabin output');
  if(index===0)out.textContent=localise('间隔 P99  ', "p99 ")+bench[sel][2].toFixed(1)+' ms';
  if(index===1)out.textContent=comparisons[sel].map(([n,d],i)=>(i?localise('对手 ', "Rivals "):localise('中方 ', "China "))+Math.round(n/d*100)+'%').join('  /  ');
  if(index===2)out.textContent=localise('额外延迟约 ', "Delay ≈ ")+6*sel+localise(' 帧', " frames");
  bank[index].refresh()
 }
 function clearPress(){
  clearTimeout(delayHandle);cancelAnimationFrame(innerFrame);pressTime=-1;
  bank[index]?.pose(0);$('.strike')?.classList.remove('pending','responded')
 }
 function sample(){
  if(!active||index!==2||pos<1||!forward)return;
  clearPress();
  const button=$('.strike'),output=$('#cabin output');
  button.classList.add('pending');output.textContent=localise('已按下', "Pressed");
  const ack=()=>{
   button.classList.remove('pending');button.classList.add('responded');
   output.textContent=localise('已响应 · 设定 ', "Response after ")+100*inputIndex+' ms';
   pressTime=performance.now();
   function tap(ts){
    if(!active||pressTime<0)return;
    const f=Math.max(0,(ts-pressTime)/425);
    bank[2].pose(reduced.matches?0:1-t(.2,.88,f));draw();
    if(f<1)innerFrame=requestAnimationFrame(tap);else button.classList.remove('responded')
   }
   tap(pressTime)
  };
  if(inputIndex)delayHandle=setTimeout(ack,inputIndex*100);else ack()
 }
 function measure(){
  width=host.clientWidth;height=host.clientHeight;
  let scale=Math.min(Math.max(1,devicePixelRatio),1920/width,1450/height);
  gl.setSize(Math.round(width*scale),Math.round(height*scale),false);
  const rect=wrap.getBoundingClientRect(),bounds=host.getBoundingClientRect();
  canvas.style.cssText='width:'+width+'px;height:'+height+'px;left:'+(bounds.left-rect.left)+'px;top:'+(bounds.top-rect.top)+'px';
  initial=rect.width*cam.zoom/(cam.right-cam.left);
  lens=Math.min(height*.86,width*1.062);
  cx=width/2;cy=height/2;
  const p=anchor.clone().applyQuaternion(homePose).add(rig.root.position);
  startX=rect.left-bounds.left+rect.width*.5+p.x*initial;
  startY=rect.top-bounds.top+rect.height*.5-p.y*initial
 }
 function attach(external){
  if(external&&lock.unit.parent===selected||!external&&lock.unit.parent===inner)return;
  if(external){
   selected.add(lock.unit);lock.unit.scale.setScalar(.36);
   lock.unit.rotation.z=roll
  }else{
   inner.add(lock.unit);lock.unit.scale.setScalar(1);lock.unit.rotation.z=0;
  }
 }
 function draw(){
  if(!active)return;
  const mix=T.MathUtils.lerp;
  // Track the contact point until the claws close. Move up to the nose glass
  // on the same side of the craft, never swinging around behind the engines.
  const slew=t(.014,.211),rendezvous=t(.012,.253),close=t(.216,.392);
  const clamp=t(.389,.451),pivot=t(.454,.598),push=t(.485,.633);
  const slide=t(.715,.816),unlock=t(.647,.739),travel=t(.771,.994);
  const centered=pos>=.598;
  attach(!centered);lock.set(index,slide,unlock);
  const sideX=width*.297,sideY=height*.457,shift=t(.002,.243);
  const x=mix(mix(startX,sideX,shift),cx,pivot),y=mix(mix(startY,sideY,shift),cy,pivot);
  const wide=Math.min(height*.106,width*.067),tight=Math.min(height*.158,width*.119);
  const ppu=mix(mix(initial,wide,t(.035,.26)),tight,t(.254,.44));
  if(centered){
   // At the forward bulkhead the destination door is already in front of us.
   const distance=mix(mix(3.66,2.46,t(.577,.795)),-4.43,travel);
   innerCam.position.set(0,0,distance);
   projection(innerCam,Math.max(0,distance),lens,cx,cy-t(.885,.993)*height*.043);
   gl.render(inner,innerCam)
  }else{
   if(pivot===0)rig.root.quaternion.copy(homePose).slerp(sidePose,slew);
   else rig.root.quaternion.setFromAxisAngle(axisZ,-.093*(1-pivot))
    .multiply(turnQ.setFromAxisAngle(axisY,mix(1.304,pi/2,pivot)))
    .multiply(rollQ.setFromAxisAngle(axisZ,.711+swing));
   pt.copy(anchor).applyQuaternion(rig.root.quaternion).add(rig.root.position);
   normal.copy(axisZ).applyQuaternion(rig.root.quaternion);
   const gap=.048+3.56*(1-close);
   ship.position.copy(launch).lerp(normal.multiplyScalar(gap),rendezvous);
   const arc=4*rendezvous*(1-rendezvous);
   ship.position.y+=arc*(1.13+index*.24);
   ship.position.z+=arc*1.45;
   ship.position.add(pt);
   const rollAtDock=mix(1.107,pi/2,pivot);
   turnQ.copy(rig.root.quaternion).multiply(rollQ.setFromAxisAngle(axisZ,rollAtDock-.711-swing));
   ship.quaternion.copy(launchAim).slerp(turnQ,rendezvous);
   courier.thrust((1-t(.232,.356))*(.28+.72*t(0,.11)),clamp);
   const focal=mix(height*2.51/Math.max(.009,t(.084,.274)),lens,pivot);
   // A logarithmic dolly keeps the glazing in frame through the final close-up.
   const distance=.629+Math.exp(mix(Math.log(focal/ppu-.629),Math.log(.107),push));
   hullCam.position.copy(pt).addScaledVector(normal.set(0,0,1).applyQuaternion(rig.root.quaternion),1.091*t(.451,.591));
   hullCam.position.z+=distance;
   projection(hullCam,distance,focal,x,y);
   gl.render(scene,hullCam)
  }
  host.style.setProperty('--visor',t(.567,.598)*(1-t(.598,.643)));
  const fade=t(0,.067),enter=t(.936,.999);
  host.style.setProperty('--fade',fade);
  $('header').style.opacity=1-fade;
  host.style.setProperty('--enter',enter);
  host.style.setProperty('--glide',t(0,.622));
  host.style.setProperty('--sky',t(.793,.94));
  track.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+Math.max(.52,(ppu*.84+15)/57)+')';
  track.style.opacity=t(0,.026)*(1-t(.225,.334));
  hud.style.opacity=1-t(.915,.953);
  let phase=pos<.215?localise('接近舱口', "Approaching"):pos<.389?localise('减速对接', "Slowing down"):pos<.446?localise('锁紧接口', "Locking"):pos<.505?localise('对接完成', "Docked"):pos<.623?localise('进入前舱', "Entering airlock"):pos<.739?localise('解锁舱门', "Unlocking"):pos<.816?localise('开启舱门', "Opening hatch"):localise('进入舱室', "Entering bay");
  if(!forward)phase=pos>.815?localise('退出舱室', "Leaving bay"):pos>.607?localise('关闭舱门', "Closing hatch"):pos>.447?localise('返回飞船', "Boarding"):pos>.389?localise('释放接口', "Unlocking"):pos>.19?localise('脱离舱口', "Undocking"):localise('返回轨道', "Returning to orbit");
  if(tag!==phase){tag=phase;log.lastElementChild.textContent=phase}
  log.classList.toggle('sealed',clamp>.72&&pos<.598);
  log.style.setProperty('--fraction',forward?pos:1-pos);
 }
 function finish(){
  flightAudio.stop();
  cancelAnimationFrame(raf);raf=0;
  if(!forward){end();resume();return}
  pos=1;draw();hud.hidden=true;cabin.inert=false;
  host.classList.add('docked');$('#jump').blur();
  if(rewind)$('.return-orbit').focus({preventScroll:true})
 }
 function tick(ts){
  if(!active)return;
  // Guard the first frame of a newly compiled shader on slower GPUs.
  const dt=prev==null?0:Math.max(0,Math.min(78,ts-prev));
  if(prev!=null&&dt<9){raf=requestAnimationFrame(tick);return}
  prev=ts;pos=T.MathUtils.clamp(pos+dt/(forward?4380:-3140),0,1);
  if(stillMode()||pos===(forward?1:0)){finish();return}
  draw();flightAudio.tick(pos);raf=requestAnimationFrame(tick)
 }
 function begin(id,animate){
  if(active&&id===index){if(!forward)play(true);return}
  if(active){end();resume()}
  active=true;index=id;forward=true;pos=0;tag='';
  selected=rig.pins[id];homePose.copy(rig.root.quaternion);
  anchor=rig.root.worldToLocal(selected.getWorldPosition(new T.Vector3()));
  roll=-(.711+rig.ring.rotation.z+pi*2*id/3+.1);
  launch.copy(ship.position).sub(pt.copy(anchor).applyQuaternion(homePose).add(rig.root.position));
  launchAim.copy(ship.quaternion);
  const bearing=Math.atan2(anchor.y,anchor.x)+.711;
  const azimuth=Math.atan2(Math.sin(bearing),Math.cos(bearing));
  swing=(azimuth<0?-1:1)*Math.max(0,1.687-Math.abs(azimuth));
  sidePose.setFromAxisAngle(axisZ,-.093).multiply(turnQ.setFromAxisAngle(axisY,1.304))
   .multiply(rollQ.setFromAxisAngle(axisZ,.711+swing));
  gl.shadowMap.autoUpdate=false;
  mountBay(id);display();measure();theme();
  rewind=document.activeElement?.matches(':focus-visible');
  host.classList.add('journey');
  for(const n of $$('header,.wordmark,.deckfoot,#ports'))n.inert=true;
  cabin.hidden=false;cabin.inert=true;
  log.firstElementChild.textContent=two(id)+'  /  '+bays[id][0];
  if(animate&&!stillMode())play(true);else {if(animate)flightAudio.touchDock();finish()}
 }
 function play(direction){
  clearPress();forward=direction;prev=null;cancelAnimationFrame(raf);
  cabin.inert=true;host.classList.remove('docked');
  if(stillMode()){finish();return}
  flightAudio.start(pos,index);hud.hidden=false;
  if(!tunnel){connector(inner);tunnel=true}
  draw();raf=requestAnimationFrame(tick)
 }
 function end(){
  if(!active)return;
  flightAudio.stop();cancelAnimationFrame(raf);raf=0;clearPress();active=false;
  host.classList.remove('journey','docked');hud.hidden=cabin.hidden=true;
  $('header').style.removeProperty('opacity');
  for(const n of $$('header,.wordmark,.deckfoot,#ports'))n.inert=false;
  gl.autoClear=true;gl.shadowMap.autoUpdate=true;
  for(const k of ['--fade','--enter','--glide','--sky','--visor'])host.style.removeProperty(k);
  canvas.removeAttribute('style');lock.unit.removeFromParent();
  rig.root.quaternion.copy(homePose);cabin.replaceChildren();
  if(rewind&&!forward)$$('.port')[index].focus({preventScroll:true})
 }
 function theme(){
  const dim=bayMode();
  dome.intensity=dim?1.04:1.75;key.intensity=dim?1.92:2.23;rimLight.intensity=dim?2.64:1.83
 }
 $('#jump').onclick=finish;
 return {begin,end,sample,back(){if(active&&forward)play(false)},get active(){return active},
  get moving(){return !!raf},skip:finish,refresh(){if(active){theme();measure();draw()}}}
}


// orbital.js
// YL-01: the photovoltaic boom and docking spindle stay fixed while the crew ring turns.
function laminate(){
 return ink('photocells',1024,512,(c,w,h)=>{
  const gradient=c.createLinearGradient(0,0,w,h);
  for(const [p,v] of [[0,'#34425d'],[.22,'#1b2d4d'],[.57,'#162034'],[.76,'#334768'],[1,'#141f35']])gradient.addColorStop(p,v);
  c.fillStyle=gradient;c.fillRect(0,0,w,h);
  for(let i=0;i<32;i++)for(let j=0;j<12;j++){
   const x=i*32,y=j*h/12;
   c.fillStyle='rgba(117,171,220,'+((i*19+j*11)%17/132)+')';
   c.fillRect(x+1,y+1,29,40);
   c.fillStyle='#8193a5';c.fillRect(x,y,1,h/12);c.fillRect(x,y,32,1.1);
   c.fillStyle='#0e182e9a';for(let r=0;r<5;r++)c.fillRect(x+r*6+3,y,1.45,h/12);
   if(i%8===0){c.fillStyle='#849fc9';c.fillRect(x,y,4,h/12)}
   if(j%6===0){c.fillStyle='#b7cde8';c.fillRect(x,y,32,3)}
  }
 },true)
}
function stationModel(parent){
 const root=group(parent),hull=group(root),ring=group(root,0,0,.91);
 const ice=0xf8fbff,ivory=0xdce6f3,edge=0x9aa6aa,platinum=0x80929d,seal=0x161e28,inkblue=0x1b3351,foil=0xff723a;
 const emissive=new T.MeshBasicMaterial({color:0xff9954}),portLight=new T.MeshBasicMaterial({color:0x91eaff});
 function sleeve(g,z,r,d,c,n=64){return disc(g,c,0,0,z,r,d,'z',n)}
 function truss(g,L,scale){
  let steps=Math.round(L/.552),step=L/steps;
  for(let sign of [-1,1]){
   for(let face of [-1,1])block(g,paper,L/2,sign*scale,face*scale,L,.039,.039);
   for(let i=0;i<steps;i++){
    const x=(i+.5)*step,angle=Math.atan2(scale*2,step)*(i%2===0?1:-1),d=Math.hypot(scale*2,step);
    block(g,edge,x,0,scale*sign,d,.041,.041).rotation.z=angle;
    block(g,ivory,x,scale*sign,0,d,.039,.039).rotation.y=angle;
    block(g,steel,step*i,0,scale*sign,.029,scale*2,.028)
   }
  }
  disc(g,alloy,L/2,0,0,scale*.45,L,'x')
 }
 // Azimuth-stabilized solar arrays.
 for(let side of [-1,1]){
  const spar=group(hull,0,0,-2.237);spar.rotation.z=side<0?pi:0;
  truss(spar,9.614,.139);
  for(let i=0;i<8;i++)block(spar,(i%3===0?lemon:paper),1.36+i*.436,.199,.232,.301,.129,.269);
  for(let x of [1.81,3.59,4.72,7.15,9.538]){
   disc(spar,platinum,x,0,0,.227,.214,'x',16);disc(spar,lemon,x+.104,0,0,.235,.053,'x',16)
  }
  for(let s of [-1,1]){
   const frame=group(spar,0,0,0);frame.rotation.x=side*.21;frame.scale.y=.692;
   for(let j=0;j<2;j++){
    const x=5.916+2.454*j,y=s*1.497;
    block(frame,seal,x,y,0,2.298,2.357,.092);
    for(let l of [-1,1]){
     const pane=group(frame,x,y+s*.581*l,0);
     decal(pane,laminate(),0,0,.051,2.279,1.096);
     decal(pane,laminate(),0,0,-.051,2.279,1.096,'back');
     for(let dir of [-1,1]){
      block(pane,edge,0,dir*.557,0,2.296,.028,.123);
      block(pane,steel,dir*1.15,0,0,.051,1.157,.124)
     }
     block(pane,platinum,0,0,0,.038,1.122,.126);
    }
    for(let k=0;k<4;k++)block(frame,ivory,x-.934+k*.624,s*.361,0,.221,.117,.196);
   }
   for(let x of [4.698,7.146,9.592]){
    block(frame,paper,x,s*1.481,0,.073,2.751,.174);
    block(frame,lemon,x,s*2.74,0,.123,.181,.176)
   }
  }
 }
 // Narrow pressurized spindle. A dark belt separates the ceramic sections.
 const spindle=group(hull);
 for(const [z,r,d,c] of [
   [-4.58,.41,.3,seal],[-4.391,.51,.133,platinum],[-3.715,.587,1.233,ice],
   [-3.17,.619,.077,foil],[-2.861,.641,.507,inkblue],[-2.252,.799,.75,alloy],
   [-1.921,.814,.076,ivory],[-1.076,.612,1.668,ice],[-.193,.678,.211,seal],
   [.207,.758,.633,ivory],[.946,.853,.88,inkblue],[1.447,.879,.123,foil],
   [1.99,.796,.994,ice],[2.526,.747,.146,inkblue],[2.809,.703,.431,ivory],
   [3.063,.644,.101,seal],[3.195,.563,.163,platinum],[3.312,.446,.119,inkblue],
   [3.404,.348,.114,seal]])sleeve(spindle,z,r,d,c,48);
 rim(spindle,portLight,0,0,3.457,.269,.019);
 label(spindle,'Y',0,0,3.463,.276,.307,'#e0f5ff');
 for(let i=0;i<12;i++){
  const k=swivel(spindle,i,12);
  block(k,alloy,0,.577,-.948,.105,.113,1.544,.02);
  block(k,i%4===0?foil:ivory,0,.8,.944,.301,.177,.688,.038);
  block(k,steel,0,.785,2.092,.097,.061,.616,.02);
  block(k,inkblue,0,.699,2.834,.259,.047,.172,.021);
  block(k,i%3?platinum:portLight,0,.724,2.829,.211,.016,.069);
  if(i%3===0)block(k,ivory,0,.412,-4.469,.108,.113,1.029,.017)
 }
 // Paired slender, splayed supports keep the spaces between the hub and ring open.
 for(let i=0;i<3;i++){
  const arm=swivel(ring,i,3);arm.rotation.z+=.1;
  for(let s of [-1,1]){
   const strut=group(arm,s*.314,.704,0);strut.rotation.z=-s*.21;
   block(strut,alloy,0,1.635,0,.163,3.279,.153);
   block(strut,ice,0,1.603,.081,.164,3.187,.07,.022);
   block(strut,inkblue,s*.141,1.621,0,.033,3.17,.054);
   for(let j of [.273,2.897])block(strut,j<1?foil:steel,0,j,.015,.21,.112,.221,.012);
   block(strut,platinum,0,3.102,-.008,.301,.347,.271,.037)
  }
  const brace=group(arm);brace.rotation.z=pi/3;
  block(brace,alloy,0,2.396,0,.069,3.152,.081);
  for(let y of [1.236,3.456])block(brace,ice,0,y,0,.125,.884,.143,.016)
 }
 // A continuous curved window band with flush segmented cladding on either side.
 function arc(parent,r,half,depth,z,c,span=2*pi,count=144){
  const profile=[[r+half,-depth],[r+half,depth],[r-half,depth],[r-half,-depth],[r+half,-depth]];
  const key=['band',r,half,depth,span,count].join('/');
  const surf=geo(key,()=>new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),count,pi-span*.5,span));
  mesh(parent,surf,c,0,0,z).rotation.x=pi/2
 }
 arc(ring,4.09,.274,.314,0,inkblue);
 arc(ring,4.09,.235,.343,0,seal);
 for(let z of [-.32,.32]){
  rim(ring,edge,0,0,z,3.848,.041);
  rim(ring,ice,0,0,z,4.319,.041)
 }
 rim(ring,platinum,0,0,-.093,4.55,.038);
 rim(ring,alloy,0,0,.13,3.652,.031);
 for(let i=0;i<36;i++){
  const k=swivel(ring,i,36);k.rotation.z+=.1;
  const seam=i%12===1||i%12===11;
  arc(k,4.094,.297,.286,0,seam?foil:ice,.167,6);
  arc(k,4.092,.29,.078,.296,seam?foil:ivory,.169,6);
  arc(k,4.093,.135,.024,.374,inkblue,.17,6);
  for(let j=0;j<5;j++){
   const w=group(k);w.rotation.z=.03*(j-2);
   block(w,(i+j)%7===1?portLight:(i+j)%13===0?emissive:platinum,0,4.092,.398,.089,.106,.014)
  }
  if(i%3===0){
   block(k,platinum,0,4.462,-.079,.134,.245,.114,.012);
   block(k,ivory,0,3.754,.099,.101,.293,.119,.015);
   block(k,steel,0,4.386,.004,.402,.086,.416,.018);
   block(k,i%2?ivory:inkblue,0,4.454,.004,.277,.083,.392,.019);
   block(k,portLight,0,4.466,.202,.119,.029,.022)
  }
 }
 // Individual project capsules. Keep all three mating faces in the same plane.
 const pins=[];
 for(let i=0;i<3;i++){
  const p=swivel(ring,i,3);p.rotation.z+=.1;
  const pod=group(p,0,4.092,.527);
  sleeve(pod,.138,.526,2.469,alloy,24);
  for(const [z,r,d,c] of [
    [-1.128,.397,.24,inkblue],[-.963,.569,.213,ice],[-.824,.595,.066,foil],
    [-.53,.598,.497,platinum],[-.128,.576,.289,inkblue],[.391,.601,.781,ice],
    [.817,.624,.075,inkblue],[.928,.611,.136,foil],[1.129,.57,.236,ice],
    [1.269,.557,.045,platinum],[1.393,.481,.226,seal],[1.527,.428,.104,ivory]
  ])sleeve(pod,z,r,d,c,32);
  rim(pod,portLight,0,0,1.572,.365,.019);sleeve(pod,1.57,.327,.022,inkblue,32);
  for(let n=0;n<8;n++){
   const k=swivel(pod,n,8);
   block(k,platinum,0,.583,.344,.063,.061,.678,.011);
   block(k,inkblue,0,.593,1.098,.174,.064,.124,.013);
   block(k,n%2?portLight:edge,0,.626,1.094,.097,.011,.038)
  }
  disc(pod,steel,0,.778,-.647,.051,.508,'y');disc(pod,edge,0,1.272,-.647,.023,.559,'y');
  disc(pod,emissive,0,1.537,-.647,.049,.082,'y');
  pins.push(group(pod,0,0,1.583))
 }
 batch(hull);batch(ring);
 return {root,ring,pins}
}
function orbitView(){
 const canvas=$('#orbital'),wrap=$('.panorama'),tags=$('#ports'),backup=$('#orbitalPoster');
 const pinNames=bays.map(a=>a[0]);
 tags.innerHTML=pinNames.map((n,i)=>'<button data-to="bay/'+i+`" class="port" aria-label="${localise("进入", "Enter ")}`+n+'">'+
  '<i class="leader" aria-hidden="true"></i><i class="beacon" aria-hidden="true"></i>'+
  '<span class="flag"><b>'+two(i)+'</b><span>'+n+ico('arrow')+'</span></span></button>').join('');
 const labels=$$('.port'),links=$$('.docks button');
 const positions=labels.map(b=>({line:b.querySelector('.leader'),pin:b.querySelector('.beacon'),x:0,y:0,lx:0,ly:0,ready:false}));
 let hover=null,focused=null,held=-1,lit=-1,collar,flagW=0,flagH=0,press=null;
 let gl,scene,cam,rig,key,fill,side,sky,earth,drawn=false,active=false,play=!stillMode(),frame=0,stamp=0;
 let pitch=.402,tilt=.402,yaw=-.748,goal=-.748,angle=.09,tm=0,hand=null;
 let flight=null,courier=null;
 const enabled=()=>active&&!flight?.active&&!wheel.open&&!document.hidden;
 // Keep the pointer's target steady while the rotating ring moves underneath.
 // The world-space collar, locator and leader all stay attached to the hatch.
 function lightUp(){
  const el=hover||focused;
  const n=el?Number(el.dataset.to.split('/')[1]):-1;
  if(n===lit)return;
  lit=n;
  labels.forEach((b,i)=>{
   b.classList.toggle('marked',i===lit);
   links[i].classList.toggle('marked',i===lit)
  });
  if(collar){
   collar.removeFromParent();
   if(n>=0&&!flight?.active)rig.pins[n].add(collar)
  }
  if(enabled()&&!play)resume()
 }
 function clearHover(){
  held=-1;hover=focused=null;lightUp()
 }
 for(const b of [...labels,...links]){
  const id=labels.indexOf(b);
  let dragged=false;
  b.addEventListener('pointerenter',e=>{
   if(e.pointerType==='touch'||hand||!enabled())return;
   held=-1;hover=b;lightUp()
  });
  b.addEventListener('pointerleave',()=>{
   if(held===id)held=-1;
   if(hover===b){hover=null;lightUp()}
  });
  b.addEventListener('pointerdown',e=>{
   if(!enabled()||e.button!==0)return;
   hover=b;held=id;lightUp();
   if(id!==-1&&!hand&&!press){
    dragged=false;
    press=[e.pointerId,e.clientX,e.clientY,goal,pitch];
    b.setPointerCapture(e.pointerId)
   }
  });
  // A drag can start anywhere on the rig, including a marker. Wait for
  // deliberate movement before taking control from the automatic spin.
  b.addEventListener('pointermove',e=>{
   if(!press||e.pointerId!==press[0])return;
   if(!dragged&&Math.hypot(e.clientX-press[1],e.clientY-press[2])<7)return;
   if(!dragged){dragged=true;hand=press;clearHover()}
   drag(e)
  });
  b.addEventListener('lostpointercapture',e=>{
   if(press?.[0]!==e.pointerId)return;
   if(hand===press)hand=null;
   press=null;resume()
  });
  b.addEventListener('click',e=>{
   if(dragged&&e.detail!==0){e.preventDefault();e.stopPropagation()}
   dragged=false
  });
  b.addEventListener('pointercancel',clearHover);
  b.addEventListener('focus',()=>{if(enabled()&&b.matches(':focus-visible')){focused=b;lightUp()}});
  b.addEventListener('blur',()=>{if(focused===b){focused=null;lightUp()}});
  if(id!==-1){
   const holdLabel=e=>{
    const settling=Math.abs(tilt-pitch)+Math.abs(yaw-goal)>.012;
    if(enabled()&&hover===b&&!hand&&!press&&!settling&&e.pointerType!=='touch')held=id
   };
   const flag=b.querySelector('.flag');
   flag.addEventListener('pointerenter',holdLabel);
   flag.addEventListener('pointermove',holdLabel)
  }
 }
 window.addEventListener('blur',clearHover);
 $('#wheel').addEventListener('beforetoggle',clearHover);
 function boot(){
  const opt={alpha:true,antialias:true,powerPreference:'low-power'},context=canvas.getContext('webgl2',opt);
  if(!context)throw Error('WebGL2 unavailable');
  gl=new T.WebGLRenderer({canvas,context,...opt});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.setClearColor(0,0);scene=new T.Scene();cam=new T.OrthographicCamera(-11,11,8,-8,.1,89);cam.position.z=32;
  fill=new T.HemisphereLight(0xf1f7ff,0xa0b8db,1.62);scene.add(fill);
  key=new T.DirectionalLight(0xfff7e8,2.48);key.position.set(-7.1,10.05,6.9);key.castShadow=true;
  const res=innerWidth<680?1024:2048;key.shadow.mapSize.set(res,res);
  Object.assign(key.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:38});key.shadow.normalBias=.011;key.shadow.bias=-.00013;scene.add(key);
  side=new T.DirectionalLight(0xb9d9ff,2.18);side.position.set(6,1,-6);scene.add(side);
  rig=stationModel(scene);scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);
  collar=new T.Group();
  for(const [r,s] of [[.58,.033],[.445,.026]]){
   const arc=rim(collar,signal,0,0,.004,r,s);arc.castShadow=arc.receiveShadow=false
  }
  courier=makeShuttle(scene);
  flight=stationPassage({gl,scene,rig,cam,canvas,wrap,courier,resume(){resize();resume()}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',()=>{if(screenId==='orbit')mount()});
  new ResizeObserver(resize).observe(wrap)
 }
 function fallback(){
  leave();canvas.hidden=true;backup.hidden=false;backup.src=cover;$('.flighttools').hidden=true;tags.hidden=true
 }
 function theme(){
  if(!active||!gl)return;
  const dim=document.documentElement.dataset.theme==='dark';
  fill.intensity=dim?.78:1.84;key.intensity=dim?2.36:2.71;side.intensity=dim?3.79:2.35;
  key.color.set(dim?0xe8f0ff:0xfff5e1);if(flight?.active)flight.refresh();else paint()
 }
 function resize(){
  if(!active)return;
  const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
  flagW=labels[0].offsetWidth;flagH=labels[0].offsetHeight;
  held=-1;positions.forEach(p=>p.ready=false);
  const f=Math.min(2220/w,1840/h,Math.max(1.55,devicePixelRatio*1.18));
  let width=Math.max(19.94,w/h*14.85),height=width*h/w;
  Object.assign(cam,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});cam.updateProjectionMatrix();
  if(flight?.active){flight.refresh();return}
  gl.setSize(Math.round(w*f),Math.round(h*f),false);paint()
 }
 const point=new T.Vector3();
 function positionTags(w,h){
  let cx=0,cy=0;
  rig.pins.forEach((pin,i)=>{
   point.setFromMatrixPosition(pin.matrixWorld).project(cam);
   const p=positions[i];p.x=w*(1+point.x)/2;p.y=h*(1-point.y)/2;
   cx+=p.x/3;cy+=p.y/3
  });
  const clamp=T.MathUtils.clamp,small=flagW<85;
  const rx=flagW*.5+clamp(.087*w,small?24:48,104);
  const ry=flagH*.5+clamp(.124*h,small?23:46,118);
  const minX=flagW*.5+w*(small?.042:.051),maxX=w*(small?.942:.945)-flagW*.5;
  const minY=flagH*.5+h*(small?.043:.102),maxY=h*(small?.912:.925)-flagH*.5;
  const aperture=clamp(w*cam.zoom/(cam.right-cam.left)*1.78,small?36:53,small?65:120);
  const scale=w*cam.zoom/(cam.right-cam.left);
  const shipX=w/2+courier.idleCentre.x*scale,shipY=h/2-courier.idleCentre.y*scale;
  const placed=[];
  if(held>=0&&positions[held].ready)placed.push(positions[held]);
  positions.forEach((p,i)=>{
   const b=labels[i];
   if(i!==held||!p.ready){
    const angle=Math.atan2(p.y-cy,p.x-cx);
    let x,y;
    // Try neighbouring bearings when the ring is edge-on or tightly framed.
    for(const offset of [0,.5,-.5,1,-1,1.5,-1.5,2,-2,pi]){
     x=clamp(p.x+rx*Math.cos(angle+offset),minX,maxX);
     y=clamp(p.y+ry*Math.sin(angle+offset),minY,maxY);
     if(placed.some(q=>Math.abs(q.lx-x)<flagW+8&&Math.abs(q.ly-y)<flagH+10))continue;
     if(positions.some(q=>Math.abs(q.x-x)<flagW/2+12&&Math.abs(q.y-y)<flagH/2+14))continue;
     if(Math.abs(x-shipX)<flagW/2+2.2*scale&&Math.abs(y-shipY)<flagH/2+1.67*scale)continue;
     break
    }
    const k=(p.ready&&play&&!hand) ? .28 : 1;
    p.lx+=(x-p.lx)*k;p.ly+=(y-p.ly)*k;p.ready=true;
    placed.push(p)
   }
   const dx=p.x-p.lx,dy=p.y-p.ly,len=Math.hypot(dx,dy);
   b.style.transform='translate3d('+p.lx.toFixed(2)+'px,'+p.ly.toFixed(2)+'px,0)';
   p.pin.style.transform='translate3d('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px,0)';
   p.pin.style.setProperty('--diameter',aperture.toFixed(1)+'px');
   p.line.style.width=Math.max(0,len-8)+'px';
   p.line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
  })
 }
 function paint(){
  if(!active)return;
  rig.root.rotation.set(tilt,yaw,.711,'ZXY');rig.ring.rotation.z=angle;
  rig.root.position.set(-.94,.142+Math.sin(tm*.00059)*.088,0);
  const m=rig.root.rotation,ax=new T.Matrix4().makeRotationFromEuler(m).elements;
  const wide=Math.abs(ax[0])*9.85+Math.abs(ax[4])*2.06+Math.abs(ax[8])*2.5;
  const tall=Math.abs(ax[1])*9.85+Math.abs(ax[5])*2.06+Math.abs(ax[9])*2.5;
  cam.zoom=Math.min(1,(cam.right-1.36)/wide,(cam.top-.42)/tall);
  cam.updateProjectionMatrix();
  courier.idle(cam,tm);gl.render(scene,cam);
  positionTags(wrap.clientWidth,wrap.clientHeight)
 }
 function resume(){if(enabled()&&!frame)frame=requestAnimationFrame(tick)}
 function tick(ts){
  frame=0;if(!enabled())return;
  const dt=ts-stamp;
  const settling=Math.abs(tilt-pitch)+Math.abs(yaw-goal)>.0004;
  if(dt>=32||settling||hand||!play){
   const d=Math.min(58,dt);stamp=ts;
   const k=reduced.matches?1:1-Math.exp(-d/80);
   if(play&&!hand){tm+=d;angle+=.000046*d}
   yaw+=(goal-yaw)*k;tilt+=(pitch-tilt)*k;
   paint()
  }
  if(play||settling)resume()
 }
 function leave(){flight?.end();active=false;clearHover();hand=press=null;if(frame)cancelAnimationFrame(frame);frame=0}
 function enter(i,animate){
  if(!active)mount();if(!active||!flight)return false;
  clearHover();
  if(frame)cancelAnimationFrame(frame);frame=0;hand=null;
  goal=yaw;pitch=tilt;
  try{flight.begin(i,animate);return true}
  catch(e){console.warn('Bay rendering:',e.message);leave();return false}
 }
 function mount(){
  try{if(!gl)boot();if(!gl||gl.getContext().isContextLost())return fallback();
   active=true;backup.hidden=true;canvas.hidden=false;$('.flighttools').hidden=false;tags.hidden=false;resize();theme();resume()
  }catch(e){console.warn('Station rendering:',e.message);fallback()}
 }
 function sync(){
  const b=$('#orbitPause');b.setAttribute('aria-label',b.title=play?localise('暂停空间站', "Pause rotation"):localise('启动空间站', "Resume rotation"));
  b.innerHTML=play?'<svg viewBox="0 0 24 24"><path stroke-width="4" d="M8 5v14m8-14v14"/></svg>':ico('run')
 }
 $('#orbitPause').onclick=()=>{play=!play;sync();resume()};
 function limitMotion(){
  if(!stillMode())return;
  play=false;sync();if(flight?.moving)flight.skip()
 }
 compact.addEventListener('change',limitMotion);reduced.addEventListener('change',limitMotion);
 $('#orbitReset').onclick=()=>{goal=-.748;pitch=.402;angle=.09;tm=0;yaw=goal+(yaw-goal)%(2*pi);if(Math.abs(yaw-goal)>pi)yaw-=Math.sign(yaw-goal)*pi*2;resume()};
 canvas.onpointerdown=e=>{if(e.button||hand||press)return;canvas.setPointerCapture(e.pointerId);hand=[e.pointerId,e.clientX,e.clientY,goal,pitch]};
 function drag(e){if(!hand||hand[0]!==e.pointerId)return;
  goal=hand[3]+(e.clientX-hand[1])/wrap.clientWidth*5.64;
  pitch=T.MathUtils.clamp(hand[4]+(e.clientY-hand[2])/wrap.clientWidth*4,-1.32,1.32);resume()
 }
 canvas.onpointermove=drag;
 canvas.onlostpointercapture=()=>{hand=null;resume()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()});$('#wheel').addEventListener('close',resume);
 sync();return {leave,mount,theme,enter,back(){if(flight?.active)flight.back();else mount()},
  sample(){flight?.sample()},get moving(){return !!flight?.moving},skip(){flight?.skip()}}
}
const orbital=orbitView();
function stars(){
 let a=3183;const rand=()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296};
 let stars='';
 for(let i=0;i<465;i++){
  let x=rand()*1600,y=rand()*950,r=rand();
  if(r>.958)stars+='<path d="M'+(x-3)+' '+y+'h6m-3 -3v6" stroke="currentColor" stroke-width=".92" opacity=".72"/>';
  else stars+='<circle cx="'+x+'" cy="'+y+'" r="'+(.37+r*.76)+'" fill="currentColor" opacity="'+(.07+rand()*.6)+'"/>'
 }
 $('#starfield').innerHTML='<svg viewBox="0 0 1600 950" preserveAspectRatio="xMidYMid slice">'+stars+'</svg>';
}
stars();


// routes.js
// Local hash routes also work when the portfolio is opened directly from disk.
const sheet=$('.sheet'),page=$('#page'),home=$('#home'),wheel=$('#wheel');
let screenId='',activeDoc=-1;
const routeFor=n=>'work/'+docs[n][2];
const routeTab=n=>(screenId==='lab'?'lab/':'show/')+n;
let pageTurn,version=0;
function navigate(){
 syncLanguageLinks();
 const rev=++version;
 const next=location.hash.split('/')[1]||'orbit';
 const inner=screenId==='bay',outside=screenId==='orbit';
 pageTurn?.skipTransition();
 const crossing=outside&&next==='bay'||inner&&next==='orbit';
 if(!document.startViewTransition||reduced.matches||document.hidden||screenId===next||
    crossing&&!compact.matches||orbital.moving){
  render();
  if(!document.startViewTransition&&!reduced.matches&&compact.matches)
   sheet.animate([{opacity:.38},{opacity:1}],{duration:185,easing:'ease-out'});
  return
 }
 const levels={orbit:0,bay:1,show:2,lab:3,profile:2,all:2,work:4,read:5};
 const reverse=levels[next]<levels[screenId];
 const el=document.documentElement;
 el.dataset.change=compact.matches?'blend':inner?'desk':next==='bay'?'return':reverse?'back':'next';
 const turn=document.startViewTransition(()=>{if(rev===version)render()});
 pageTurn=turn;
 turn.finished.finally(()=>{if(pageTurn===turn){pageTurn=null;delete el.dataset.change}})
}
function go(to,replace=false){
 if(wheel.open)wheel.close();
 const hash='#/'+to;
 if(location.hash===hash)return;
 if(replace){history.replaceState(null,'',hash);navigate()}
 else location.hash=hash
}
function changeTab(i){
 const n=(i+3)%3;
 go(routeTab(n),true)
}
function render(){
 // Keep bookmarks from the previous homepage pointing to their content.
 if(location.hash==='#works'||location.hash==='#categories')history.replaceState(null,'','#/all');
 if(location.hash==='#resume'||location.hash==='#contact')history.replaceState(null,'','#/profile');
 let [,view,key,anchor]=location.hash.split('/');
 if(wheel.open)wheel.close();if(zoom.open)zoom.close();
 clearTimeout(sampleTimer);clearTimeout(clearTimer);
 activeDoc=docs.findIndex(d=>d[2]===key);
 if(!['bay','lab','show','profile','all','work','read','orbit'].includes(view)||(view==='work'&&activeDoc<0))view='orbit';
 if(view==='show'||view==='lab'||view==='bay')current=['0','1','2'].includes(key)?+key:0;
 if(view==='work')current=activeDoc<4?0:activeDoc===6?2:1;
 if(view==='read')current=1;
 const from=screenId;
 const station=view==='bay'||view==='orbit';
 screenId=view;sheet.dataset.screen=station?'orbit':view;
 instrument.stop();if(!station)orbital.leave();
 $('#landing').hidden=!station;
 home.hidden=view!=='show';$('footer').hidden=!['show','lab'].includes(view);
 page.hidden=!home.hidden||station;
 $$('nav button').forEach(b=>b.classList.toggle('current',b.dataset.action===(({show:'home',work:'all',read:'all',lab:'home'})[view]||view)));
 let title='';
 if(station){
  page.replaceChildren();window.scrollTo(0,0);
  if(view==='bay'){
   document.title=bays[current][0]+localise(' · 杨雨霖 Yulin Yang', " · Yulin Yang");
   if(!orbital.enter(current,from==='orbit'))go('lab/'+current,true)
  }else{
   document.title=localise('杨雨霖 · Yulin Yang 个人作品集', "Yulin Yang — Software & Game Design");
   if(from==='bay')orbital.back();else if(from!=='orbit')orbital.mount()
  }
  return
 }
 if(view==='show'||view==='lab'){
  const reselect=$('.stage').dataset.view!==String(current);
  if(reselect||view==='show'&&from==='show'&&unpacked)choose(current);
  $$('.tab').forEach((el,i)=>el.setAttribute('aria-pressed',current===i));
  $('#count').textContent=two(current);
  $('#toBay').dataset.to='bay/'+current;
  $('#toBay span').textContent=bays[current][0];
  title=view==='lab'?labs[current].title:chapters[current].tag;
 }else title=view==='work'?docs[activeDoc][0]:view==='read'?localise('系统拆解', "Systems"):view==='profile'?localise('个人档案', "Profile"):localise('全部作品', "All projects");
 document.title=view==='orbit'?localise('杨雨霖 · Yulin Yang 个人作品集', "Yulin Yang — Software & Game Design"):title+localise(' · 杨雨霖 Yulin Yang', " · Yulin Yang");
 if(view==='lab'){page.innerHTML=renderLab(current);instrument.mount(current)}
 else if(view==='show'){page.replaceChildren();if(from!=='show')viewer.reset(true)}
 else if(view==='profile'){page.innerHTML=profile();badge()}
 else if(view==='all'){page.innerHTML=library();libraryFilter(key)}
 else if(view==='work'){page.innerHTML=dossier(activeDoc,anchor)}
 else if(view==='read'){page.innerHTML=reader()}
 if(!stillMode()&&!pageTurn)(view==='show'?home:page).animate([{opacity:.2,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:355,easing:'ease-out'});
 window.scrollTo(0,0);
 if(anchor!==undefined&&view==='work')requestAnimationFrame(()=>$('.focus')?.scrollIntoView({block:'center'}));
}
window.addEventListener('hashchange',navigate);
history.scrollRestoration='manual';
$('#prev').onclick=()=>changeTab(current-1);
$('#next').onclick=()=>changeTab(current+1);
$$('.tab').forEach((b,i)=>b.onclick=()=>changeTab(i));
$('#inspect').onclick=()=>go(routeFor(chapters[current].id));
$('#enter').onclick=()=>go('lab/'+current);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {action,doc,img,layer,to}=b.dataset;
 if(action==='home')go('show/'+current);
 if(action==='profile'||action==='all')go(action);
 if(to)go(to);
 if(doc!==undefined)go(routeFor(+doc));
 if(img!==undefined)imageView(+img,b.querySelector('img').alt);
 if(layer!==undefined)go(routeFor(chapters[current].id)+'/'+layer)
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||zoom.open||e.target.matches('input,select,textarea'))return;
 const key=e.key.toLowerCase();
 if(wheel.open){
  if(['arrowleft','arrowright','arrowup','arrowdown'].includes(key)){e.preventDefault();selectSector(selected+(['arrowleft','arrowup'].includes(key)?-1:1),true)}
  if(key==='t'){e.preventDefault();wheel.close()}
  if(key==='enter'&&e.target.id!=='hideWheel'){e.preventDefault();confirmSector()}
  return
 }
 if(orbital.moving){
  if(e.target.closest('[data-flight-sound]')&&[' ','enter'].includes(key))return;
  if(['escape',' ','enter'].includes(key)){e.preventDefault();orbital.skip()}
  return
 }
 if(key==='t'){e.preventDefault();openWheel();return}
 if(key==='d'){toggleTheme();return}
 if(key==='escape'){
  if(screenId==='show'&&unpacked)$('#explode').click();
  else if(screenId==='read')go(routeFor(4));
  else if(screenId==='show')go('bay/'+current);
  else if(screenId==='bay')go('orbit');
  else if(screenId!=='orbit')go('show/'+current);
  return
 }
 if(screenId==='bay'&&key===' '&&!e.repeat&&!e.target.closest('button')){e.preventDefault();orbital.sample();return}
 if(!['show','lab'].includes(screenId))return;
 if(key==='arrowleft'||key==='arrowright'){e.preventDefault();changeTab(current+(key==='arrowright'?1:-1))}
 if(key==='r'){if(screenId==='show')viewer.reset();else instrument.reset()}
 if(screenId==='show'&&key==='x')$('#explode').click();
 if(screenId==='lab'&&current===2&&key===' '&&!e.repeat&&!e.target.closest('button:not(#sample)')){e.preventDefault();triggerSample()}
});
render();

})();
