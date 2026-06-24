// ============================================
// 运势抽卡基础数据
// 结构：5 个大类 -> 每类 3 个选项 -> 每选项 5 种可能结果
// 权重说明：大吉10% 吉25% 中平30% 凶25% 大凶10%
// ============================================

const LEVELS = {
  great_luck: { label: '大吉', weight: 10, color: '#E63946' },
  good: { label: '吉', weight: 25, color: '#F4A261' },
  neutral: { label: '中平', weight: 30, color: '#2A9D8F' },
  bad: { label: '凶', weight: 25, color: '#457B9D' },
  great_bad: { label: '大凶', weight: 10, color: '#1D3557' }
};

// 帮助函数：快速生成一个选项的 5 个结果
function buildOutcomes(optionId, defs) {
  // defs: [{level, title, content, advice}, ...] 长度必须是5
  return defs.map((d, idx) => ({
    id: `${optionId}_o${idx + 1}`,
    option_id: optionId,
    level: d.level,
    weight: LEVELS[d.level].weight,
    title: d.title,
    content: d.content,
    advice: d.advice,
    image_url: `https://placehold.co/600x800?text=${encodeURIComponent(d.title)}`
  }));
}

const categories = [
  {
    id: 'wealth',
    name: '财富',
    icon: '💰',
    options: [
      {
        id: 'wealth_invest',
        category_id: 'wealth',
        name: '投资运',
        description: '今日是否适合进行投资决策',
        outcomes: buildOutcomes('wealth_invest', [
          { level: 'great_luck', title: '财源广进', content: '今日财运极佳，投资决策大概率顺利，是出手布局的好时机。', advice: '可适度加大关注，但仍需理性评估风险。' },
          { level: 'good', title: '稳健向好', content: '投资运势平稳上升，长线布局比短炒更适合今天。', advice: '避免冲动追高，按计划执行即可。' },
          { level: 'neutral', title: '波动观望', content: '市场信号不明朗，今日不宜做重大投资决定。', advice: '可以做功课、看资料，暂缓下单。' },
          { level: 'bad', title: '谨慎为上', content: '今日投资容易受情绪影响而判断失误。', advice: '建议暂停新的投资动作，复盘现有持仓。' },
          { level: 'great_bad', title: '小心破财', content: '财运较弱，容易因冲动或被误导而蒙受损失。', advice: '今日不宜做任何投资决策，远离高风险产品。' }
        ])
      },
      {
        id: 'wealth_income',
        category_id: 'wealth',
        name: '收入运',
        description: '今日正财、工作收入相关运势',
        outcomes: buildOutcomes('wealth_income', [
          { level: 'great_luck', title: '佳音将至', content: '可能有意外的奖金、加薪或合作收益消息。', advice: '主动争取，机会站在你这边。' },
          { level: 'good', title: '收入稳定', content: '本职收入运势良好，努力会被看见。', advice: '保持节奏，按部就班完成工作。' },
          { level: 'neutral', title: '平稳如常', content: '收入运势中规中矩，没有明显起伏。', advice: '适合做长期规划，而非追求短期突破。' },
          { level: 'bad', title: '收支吃紧', content: '今日容易有计划外的支出，影响收入节奏。', advice: '控制非必要开支，留意账单细节。' },
          { level: 'great_bad', title: '财务紧张', content: '收入运势走低，可能面临延迟到账或意外损失。', advice: '做好预算，避免大额消费或借贷。' }
        ])
      },
      {
        id: 'wealth_luck',
        category_id: 'wealth',
        name: '偏财运',
        description: '今日意外之财、彩票、礼物等运势',
        outcomes: buildOutcomes('wealth_luck', [
          { level: 'great_luck', title: '天降好运', content: '偏财运极旺，可能收到意外礼物或中奖消息。', advice: '不妨小试运气，但仍要量力而行。' },
          { level: 'good', title: '小有收获', content: '今日适合小额尝试，运势对你有利。', advice: '保持轻松心态，量力参与即可。' },
          { level: 'neutral', title: '运势平平', content: '偏财方面没有特别波动。', advice: '把重心放在正财上更实际。' },
          { level: 'bad', title: '不宜赌运', content: '偏财运偏弱，容易投入多于收获。', advice: '今日避免赌博、投机性消费。' },
          { level: 'great_bad', title: '破财之相', content: '偏财运很差，容易被骗或冲动消费导致损失。', advice: '务必提高警惕，拒绝陌生的"赚钱"邀约。' }
        ])
      }
    ]
  },
  {
    id: 'career',
    name: '事业',
    icon: '💼',
    options: [
      {
        id: 'career_work',
        category_id: 'career',
        name: '工作运',
        description: '今日工作表现与顺利程度',
        outcomes: buildOutcomes('career_work', [
          { level: 'great_luck', title: '势如破竹', content: '工作效率与表现俱佳，容易获得认可。', advice: '大胆推进重要任务，是表现自己的好时机。' },
          { level: 'good', title: '顺风顺水', content: '工作进展顺利，沟通协作也比较顺畅。', advice: '保持专注，今日适合处理重要事项。' },
          { level: 'neutral', title: '按部就班', content: '工作运势平稳，无功无过。', advice: '完成日常任务即可，不必强求突破。' },
          { level: 'bad', title: '阻力增多', content: '今日工作上容易遇到沟通不畅或效率低下。', advice: '放慢节奏，避免在压力下做重要决定。' },
          { level: 'great_bad', title: '诸事不顺', content: '工作运较弱，容易出错或与人产生摩擦。', advice: '今日宜低调行事，重要决定延后再做。' }
        ])
      },
      {
        id: 'career_opportunity',
        category_id: 'career',
        name: '机遇运',
        description: '今日新机会、跳槽、合作的运势',
        outcomes: buildOutcomes('career_opportunity', [
          { level: 'great_luck', title: '机会来临', content: '可能出现重要的合作或晋升机会。', advice: '主动出击，勇敢表达自己的想法。' },
          { level: 'good', title: '机会渐显', content: '今日适合拓展人脉，留意潜在机会。', advice: '多与人交流，保持开放心态。' },
          { level: 'neutral', title: '暂无明显机遇', content: '今日机遇运势平平，按现有节奏推进即可。', advice: '可以利用今天打磨技能，为未来铺路。' },
          { level: 'bad', title: '机会延后', content: '原本期待的机会可能被推迟或暂时搁置。', advice: '保持耐心，不必过于焦虑。' },
          { level: 'great_bad', title: '错失之相', content: '今日容易因犹豫或误判而错过机会。', advice: '重大决定建议多咨询他人意见后再行动。' }
        ])
      },
      {
        id: 'career_relations',
        category_id: 'career',
        name: '人际运',
        description: '今日职场人际关系运势',
        outcomes: buildOutcomes('career_relations', [
          { level: 'great_luck', title: '贵人相助', content: '今日容易遇到愿意帮助你的贵人或合作伙伴。', advice: '主动求助或寻求合作，会有好结果。' },
          { level: 'good', title: '人缘不错', content: '与同事、合作方的关系比较融洽。', advice: '可借此机会修复或加深一些关系。' },
          { level: 'neutral', title: '关系平稳', content: '职场人际运势没有明显波动。', advice: '维持现状即可，不必刻意经营。' },
          { level: 'bad', title: '容易误会', content: '今日沟通容易产生误解，需多加留意措辞。', advice: '遇到分歧时先冷静，避免情绪化表达。' },
          { level: 'great_bad', title: '是非缠身', content: '人际运较差，容易被卷入纠纷或被误解。', advice: '尽量避免参与办公室是非话题。' }
        ])
      }
    ]
  },
  {
    id: 'relationship',
    name: '感情',
    icon: '💕',
    options: [
      {
        id: 'relationship_single',
        category_id: 'relationship',
        name: '桃花运',
        description: '今日单身者的恋爱机会运势',
        outcomes: buildOutcomes('relationship_single', [
          { level: 'great_luck', title: '桃花朵朵', content: '今日异性缘极佳，容易遇到心动的人。', advice: '不妨主动一些，参与社交场合。' },
          { level: 'good', title: '缘分渐近', content: '桃花运向好，留意身边出现的新朋友。', advice: '保持自然的状态，缘分自然会靠近。' },
          { level: 'neutral', title: '平淡如水', content: '今日感情运势平平，没有特别波动。', advice: '专注自我提升，缘分自会到来。' },
          { level: 'bad', title: '稍显冷淡', content: '今日异性缘偏弱，容易遇到错位的信号。', advice: '不必勉强社交，顺其自然就好。' },
          { level: 'great_bad', title: '宜静不宜动', content: '今日感情运势低迷，容易遇到不合适的人或场合。', advice: '今日不宜主动表白或做重大感情决定。' }
        ])
      },
      {
        id: 'relationship_couple',
        category_id: 'relationship',
        name: '情侣运',
        description: '今日已有伴侣者的相处运势',
        outcomes: buildOutcomes('relationship_couple', [
          { level: 'great_luck', title: '甜蜜满分', content: '今日与伴侣相处格外融洽，适合制造浪漫。', advice: '可以安排一次约会或惊喜。' },
          { level: 'good', title: '关系升温', content: '今日沟通顺畅，彼此理解度提升。', advice: '多表达关心，感情会更加稳固。' },
          { level: 'neutral', title: '相处平稳', content: '今日感情运势中规中矩，没有明显起伏。', advice: '维持日常的陪伴和沟通即可。' },
          { level: 'bad', title: '小有摩擦', content: '今日容易因小事产生争执或误会。', advice: '遇到矛盾时多倾听，避免翻旧账。' },
          { level: 'great_bad', title: '宜忍宜让', content: '今日感情运势低迷，容易爆发较大争执。', advice: '尽量克制情绪，重要话题延后再谈。' }
        ])
      },
      {
        id: 'relationship_family',
        category_id: 'relationship',
        name: '家庭运',
        description: '今日家人、亲情相关运势',
        outcomes: buildOutcomes('relationship_family', [
          { level: 'great_luck', title: '家和万事兴', content: '今日家庭氛围特别融洽，是团聚的好日子。', advice: '不妨主动联系家人，分享近况。' },
          { level: 'good', title: '温暖如常', content: '家庭关系运势良好，彼此关心多一些。', advice: '抽时间陪伴家人，关系会更紧密。' },
          { level: 'neutral', title: '一切如常', content: '家庭运势平稳，没有特别的事情发生。', advice: '保持日常联系即可。' },
          { level: 'bad', title: '略有分歧', content: '今日与家人容易在观点上产生分歧。', advice: '多一些耐心和理解，避免争论升级。' },
          { level: 'great_bad', title: '宜静心沟通', content: '家庭运势较弱，容易因小事引发较大情绪波动。', advice: '今日重要的家庭话题建议暂缓讨论。' }
        ])
      }
    ]
  },
  {
    id: 'health',
    name: '健康',
    icon: '🌿',
    options: [
      {
        id: 'health_body',
        category_id: 'health',
        name: '体能运',
        description: '今日身体状态与体能运势',
        outcomes: buildOutcomes('health_body', [
          { level: 'great_luck', title: '精力充沛', content: '今日体能状态极佳，适合运动或体力消耗较大的活动。', advice: '可以安排一次锻炼或户外活动。' },
          { level: 'good', title: '状态不错', content: '身体状态良好，精力比平时充足。', advice: '保持规律作息，巩固良好状态。' },
          { level: 'neutral', title: '状态平稳', content: '今日体能运势中规中矩。', advice: '正常作息饮食，不必额外调整。' },
          { level: 'bad', title: '略感疲惫', content: '今日容易感到疲劳，体能消耗后恢复较慢。', advice: '避免过度劳累，适当休息。' },
          { level: 'great_bad', title: '宜静养', content: '今日体能运势较弱，免疫力可能有所下降。', advice: '注意保暖与休息,避免剧烈运动。' }
        ])
      },
      {
        id: 'health_mental',
        category_id: 'health',
        name: '情绪运',
        description: '今日心理状态与情绪运势',
        outcomes: buildOutcomes('health_mental', [
          { level: 'great_luck', title: '心情愉悦', content: '今日心情格外舒畅，思维也更加清晰。', advice: '可以尝试新事物，灵感容易涌现。' },
          { level: 'good', title: '情绪平和', content: '今日情绪状态良好，容易保持乐观。', advice: '适合处理需要耐心的事情。' },
          { level: 'neutral', title: '情绪稳定', content: '今日情绪运势平平，没有明显波动。', advice: '保持正常节奏即可。' },
          { level: 'bad', title: '略显焦虑', content: '今日容易因小事而感到烦躁或焦虑。', advice: '可以尝试冥想、散步等方式放松。' },
          { level: 'great_bad', title: '宜放慢节奏', content: '情绪运势较弱，容易陷入负面情绪。', advice: '避免独自钻牛角尖，可与信任的人聊聊。' }
        ])
      },
      {
        id: 'health_rest',
        category_id: 'health',
        name: '睡眠运',
        description: '今日睡眠质量与作息运势',
        outcomes: buildOutcomes('health_rest', [
          { level: 'great_luck', title: '安眠好梦', content: '今晚睡眠质量极佳，容易获得深度休息。', advice: '可以早些上床,享受高质量睡眠。' },
          { level: 'good', title: '睡眠安稳', content: '今日睡眠运势良好，入睡也比较顺利。', advice: '睡前减少屏幕使用,有助于提升睡眠质量。' },
          { level: 'neutral', title: '一般般', content: '睡眠运势平平，与平时差别不大。', advice: '维持固定的作息时间即可。' },
          { level: 'bad', title: '略有失眠', content: '今日容易出现入睡困难或睡眠浅的情况。', advice: '睡前避免咖啡因和剧烈情绪波动。' },
          { level: 'great_bad', title: '宜早休息', content: '睡眠运势较弱，可能多梦或易醒。', advice: '尽量提前安排休息时间，避免熬夜。' }
        ])
      }
    ]
  },
  {
    id: 'daily',
    name: '日常',
    icon: '☀️',
    options: [
      {
        id: 'daily_luck',
        category_id: 'daily',
        name: '综合运',
        description: '今日整体运势综合指数',
        outcomes: buildOutcomes('daily_luck', [
          { level: 'great_luck', title: '万事顺遂', content: '今日整体运势非常旺，适合推进各类计划。', advice: '把握时机，大胆去做想做的事。' },
          { level: 'good', title: '顺风而行', content: '今日整体运势向好，做事比较顺利。', advice: '保持积极心态，事情会有不错的进展。' },
          { level: 'neutral', title: '平稳度日', content: '今日运势中规中矩，无功无过。', advice: '按计划行事，不必强求结果。' },
          { level: 'bad', title: '宜稳不宜进', content: '今日运势略显低迷，容易遇到小波折。', advice: '凡事多一份谨慎，避免冲动决定。' },
          { level: 'great_bad', title: '宜静待时机', content: '今日整体运势较弱，诸事不宜冒进。', advice: '今日适合休整,重要的事可以延后处理。' }
        ])
      },
      {
        id: 'daily_outing',
        category_id: 'daily',
        name: '出行运',
        description: '今日出门、旅行、通勤运势',
        outcomes: buildOutcomes('daily_outing', [
          { level: 'great_luck', title: '一路畅通', content: '今日出行特别顺利，可能有意外的美好邂逅。', advice: '适合安排远途出行或户外活动。' },
          { level: 'good', title: '出行顺利', content: '今日交通运势不错，路上不会有太多阻碍。', advice: '可以按计划出行，不必过度担心。' },
          { level: 'neutral', title: '一切如常', content: '出行运势平平，与日常无异。', advice: '正常安排行程即可。' },
          { level: 'bad', title: '宜提前准备', content: '今日出行容易遇到拥堵或延误。', advice: '建议提前出门，留出充足时间。' },
          { level: 'great_bad', title: '宜减少出行', content: '今日出行运势较弱，容易遇到意外状况。', advice: '非必要尽量减少远行，注意交通安全。' }
        ])
      },
      {
        id: 'daily_smallthings',
        category_id: 'daily',
        name: '琐事运',
        description: '今日处理日常琐事、购物、家务的运势',
        outcomes: buildOutcomes('daily_smallthings', [
          { level: 'great_luck', title: '事事顺心', content: '今日处理琐事格外顺利，效率也很高。', advice: '可以趁机把积压的小事一并处理掉。' },
          { level: 'good', title: '井井有条', content: '今日做事条理清晰，琐事运势不错。', advice: '安排好优先级,逐一完成即可。' },
          { level: 'neutral', title: '平常心对待', content: '琐事运势平平，没有特别的起伏。', advice: '按部就班处理日常事务即可。' },
          { level: 'bad', title: '略显繁琐', content: '今日小事容易接二连三地出现,稍显烦琐。', advice: '保持耐心，逐一处理不要急躁。' },
          { level: 'great_bad', title: '宜简化安排', content: '琐事运势较弱，容易因小失大或多次返工。', advice: '今日尽量简化安排，避免同时处理太多事情。' }
        ])
      }
    ]
  }
];

module.exports = { categories, LEVELS };
