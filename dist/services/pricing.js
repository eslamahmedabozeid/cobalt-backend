"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parsePricingConfig = void 0;
exports.priceServiceLine = priceServiceLine;
exports.priceBundleLine = priceBundleLine;
exports.priceLine = priceLine;
exports.applyCoupon = applyCoupon;
const prisma_1 = require("../lib/prisma");
const companyProfilePricing_1 = require("./companyProfilePricing");
Object.defineProperty(exports, "parsePricingConfig", { enumerable: true, get: function () { return companyProfilePricing_1.parsePricingConfig; } });
const businessCardsPricing_1 = require("./businessCardsPricing");
const printDesignPricing_1 = require("./printDesignPricing");
const logoDesignPricing_1 = require("./logoDesignPricing");
const visualIdentityPricing_1 = require("./visualIdentityPricing");
/** Strip forged express keys and incompatible hidden content fields before pricing. */
function sanitizeCompanyProfileAnswers(raw) {
    return (0, companyProfilePricing_1.normalizeCompanyProfileAnswers)(raw);
}
function answersFromInput(input) {
    let raw = {};
    if (input.answers && typeof input.answers === 'object') {
        raw = input.answers;
    }
    else {
        const details = input.details;
        if (details && typeof details === 'object') {
            const nested = details.__answers;
            if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
                raw = nested;
            }
        }
    }
    if (input.serviceId === companyProfilePricing_1.COMPANY_PROFILE_SERVICE_ID) {
        return sanitizeCompanyProfileAnswers(raw);
    }
    if (input.serviceId === businessCardsPricing_1.BUSINESS_CARDS_SERVICE_ID) {
        return (0, businessCardsPricing_1.normalizeBusinessCardsAnswers)(raw);
    }
    if (input.serviceId === printDesignPricing_1.PRINT_DESIGN_SERVICE_ID) {
        return (0, printDesignPricing_1.normalizePrintDesignAnswers)(raw);
    }
    if (input.serviceId === logoDesignPricing_1.LOGO_DESIGN_SERVICE_ID) {
        return (0, logoDesignPricing_1.normalizeLogoDesignAnswers)(raw);
    }
    if (input.serviceId === visualIdentityPricing_1.VISUAL_IDENTITY_SERVICE_ID) {
        return (0, visualIdentityPricing_1.normalizeVisualIdentityAnswers)(raw);
    }
    return raw;
}
async function priceServiceLine(input) {
    const qty = Math.max(1, input.quantity || 1);
    const serviceId = input.serviceId;
    if (!serviceId)
        throw new Error('serviceId required');
    const service = await prisma_1.prisma.service.findFirst({
        where: { id: serviceId, active: true },
        include: { packages: true, addons: true },
    });
    if (!service)
        throw new Error(`Service not found: ${serviceId}`);
    // Calculator line
    if (input.calculator || input.selectedOption === 'طلب مخصص من حاسبة الأسعار') {
        const calc = await prisma_1.prisma.calculatorConfig.findUnique({ where: { id: 'default' } });
        if (!calc)
            throw new Error('Calculator config missing');
        let speed = input.calculator?.speed || 'normal';
        let hasMultilingual = !!input.calculator?.hasMultilingual;
        // Fallback parse from legacy selectedAddons labels if structured data missing
        if (!input.calculator) {
            const labels = input.selectedAddons || [];
            if (labels.some((l) => l.includes('VIP') || l.includes('+250')))
                speed = 'vip';
            else if (labels.some((l) => l.includes('عاجل') || l.includes('+150')))
                speed = 'express';
            if (labels.some((l) => l.includes('متعدد اللغات') || l.includes('+200')))
                hasMultilingual = true;
        }
        let unit = service.priceSAR;
        if (speed === 'express')
            unit += calc.expressFeeSAR;
        if (speed === 'vip')
            unit += calc.vipFeeSAR;
        if (hasMultilingual)
            unit += calc.multilingualFeeSAR;
        return {
            lineType: 'calculator',
            serviceId: service.id,
            packageId: null,
            bundleId: null,
            addonIds: [],
            quantity: qty,
            serverUnitPriceSAR: unit,
            lineTotalSAR: unit * qty,
            calculator: { speed, hasMultilingual },
            serviceTitle: service.title,
            image: service.image,
        };
    }
    // Company Profile — server-side dynamic quote (v1.1)
    if (service.id === companyProfilePricing_1.COMPANY_PROFILE_SERVICE_ID) {
        let configRaw = undefined;
        if (service.pricingConfigJson) {
            try {
                configRaw = JSON.parse(service.pricingConfigJson);
            }
            catch {
                configRaw = undefined;
            }
        }
        const quote = (0, companyProfilePricing_1.computeCompanyProfileQuote)(answersFromInput(input), configRaw);
        if (!quote.ok)
            throw new Error(quote.message);
        const packageId = input.packageId;
        let pkg = packageId
            ? service.packages.find((p) => p.id === packageId && p.active)
            : null;
        if (!pkg && input.selectedOption) {
            pkg = service.packages.find((p) => p.name === input.selectedOption && p.active) || null;
        }
        if (!pkg) {
            pkg = service.packages.filter((p) => p.active).sort((a, b) => a.sortOrder - b.sortOrder)[0] || null;
        }
        if (!pkg)
            throw new Error(`No package for service ${serviceId}`);
        const unit = quote.pretaxTotalSAR;
        return {
            lineType: 'service',
            serviceId: service.id,
            packageId: pkg.id,
            bundleId: null,
            addonIds: [],
            quantity: qty,
            serverUnitPriceSAR: unit,
            lineTotalSAR: unit * qty,
            calculator: null,
            serviceTitle: service.title,
            image: service.image,
            pricingBreakdown: quote,
            blockCheckout: quote.blockCheckout,
        };
    }
    // Business Cards — server-side dynamic quote (v1.0)
    if (service.id === businessCardsPricing_1.BUSINESS_CARDS_SERVICE_ID) {
        let configRaw = undefined;
        if (service.pricingConfigJson) {
            try {
                configRaw = JSON.parse(service.pricingConfigJson);
            }
            catch {
                configRaw = undefined;
            }
        }
        const quote = (0, businessCardsPricing_1.computeBusinessCardsQuote)(answersFromInput(input), configRaw);
        if (!quote.ok)
            throw new Error(quote.message);
        const packageId = input.packageId;
        let pkg = packageId
            ? service.packages.find((p) => p.id === packageId && p.active)
            : null;
        if (!pkg && input.selectedOption) {
            pkg = service.packages.find((p) => p.name === input.selectedOption && p.active) || null;
        }
        if (!pkg) {
            pkg = service.packages.filter((p) => p.active).sort((a, b) => a.sortOrder - b.sortOrder)[0] || null;
        }
        if (!pkg)
            throw new Error(`No package for service ${serviceId}`);
        const unit = quote.pretaxTotalSAR;
        return {
            lineType: 'service',
            serviceId: service.id,
            packageId: pkg.id,
            bundleId: null,
            addonIds: [],
            quantity: qty,
            serverUnitPriceSAR: unit,
            lineTotalSAR: unit * qty,
            calculator: null,
            serviceTitle: service.title,
            image: service.image,
            pricingBreakdown: quote,
            blockCheckout: quote.blockCheckout,
        };
    }
    // Visual Identity — no launch promo; logo-status bases + add-ons (v1.0)
    if (service.id === visualIdentityPricing_1.VISUAL_IDENTITY_SERVICE_ID) {
        let configRaw = undefined;
        if (service.pricingConfigJson) {
            try {
                configRaw = JSON.parse(service.pricingConfigJson);
            }
            catch {
                configRaw = undefined;
            }
        }
        const quote = (0, visualIdentityPricing_1.computeVisualIdentityQuote)(answersFromInput(input), configRaw);
        if (!quote.ok)
            throw new Error(quote.message);
        const packageId = input.packageId;
        let pkg = packageId
            ? service.packages.find((p) => p.id === packageId && p.active)
            : null;
        if (!pkg && input.selectedOption) {
            pkg = service.packages.find((p) => p.name === input.selectedOption && p.active) || null;
        }
        if (!pkg) {
            pkg = service.packages.filter((p) => p.active).sort((a, b) => a.sortOrder - b.sortOrder)[0] || null;
        }
        if (!pkg)
            throw new Error(`No package for service ${serviceId}`);
        const unit = quote.pretaxTotalSAR;
        return {
            lineType: 'service',
            serviceId: service.id,
            packageId: pkg.id,
            bundleId: null,
            addonIds: [],
            quantity: qty,
            serverUnitPriceSAR: unit,
            lineTotalSAR: unit * qty,
            calculator: null,
            serviceTitle: service.title,
            image: service.image,
            pricingBreakdown: quote,
            blockCheckout: quote.blockCheckout,
        };
    }
    // Logo Design — package + extras dynamic quote (v1.1)
    if (service.id === logoDesignPricing_1.LOGO_DESIGN_SERVICE_ID) {
        let configRaw = undefined;
        if (service.pricingConfigJson) {
            try {
                configRaw = JSON.parse(service.pricingConfigJson);
            }
            catch {
                configRaw = undefined;
            }
        }
        const quote = (0, logoDesignPricing_1.computeLogoDesignQuote)(answersFromInput(input), configRaw);
        if (!quote.ok)
            throw new Error(quote.message);
        const packageId = input.packageId;
        let pkg = packageId
            ? service.packages.find((p) => p.id === packageId && p.active)
            : null;
        if (!pkg && input.selectedOption) {
            pkg = service.packages.find((p) => p.name === input.selectedOption && p.active) || null;
        }
        if (!pkg) {
            pkg = service.packages.filter((p) => p.active).sort((a, b) => a.sortOrder - b.sortOrder)[0] || null;
        }
        if (!pkg)
            throw new Error(`No package for service ${serviceId}`);
        const unit = quote.pretaxTotalSAR;
        return {
            lineType: 'service',
            serviceId: service.id,
            packageId: pkg.id,
            bundleId: null,
            addonIds: [],
            quantity: qty,
            serverUnitPriceSAR: unit,
            lineTotalSAR: unit * qty,
            calculator: null,
            serviceTitle: service.title,
            image: service.image,
            pricingBreakdown: quote,
            blockCheckout: quote.blockCheckout,
        };
    }
    // Print Design — multi-item dynamic quote (v1.0)
    if (service.id === printDesignPricing_1.PRINT_DESIGN_SERVICE_ID) {
        let configRaw = undefined;
        if (service.pricingConfigJson) {
            try {
                configRaw = JSON.parse(service.pricingConfigJson);
            }
            catch {
                configRaw = undefined;
            }
        }
        const quote = (0, printDesignPricing_1.computePrintDesignQuote)(answersFromInput(input), configRaw);
        if (!quote.ok)
            throw new Error(quote.message);
        const packageId = input.packageId;
        let pkg = packageId
            ? service.packages.find((p) => p.id === packageId && p.active)
            : null;
        if (!pkg && input.selectedOption) {
            pkg = service.packages.find((p) => p.name === input.selectedOption && p.active) || null;
        }
        if (!pkg) {
            pkg = service.packages.filter((p) => p.active).sort((a, b) => a.sortOrder - b.sortOrder)[0] || null;
        }
        if (!pkg)
            throw new Error(`No package for service ${serviceId}`);
        const unit = quote.pretaxTotalSAR;
        return {
            lineType: 'service',
            serviceId: service.id,
            packageId: pkg.id,
            bundleId: null,
            addonIds: [],
            quantity: qty,
            serverUnitPriceSAR: unit,
            lineTotalSAR: unit * qty,
            calculator: null,
            serviceTitle: service.title,
            image: service.image,
            pricingBreakdown: quote,
            blockCheckout: quote.blockCheckout,
        };
    }
    // Normal service package line
    const packageId = input.packageId;
    let pkg = packageId
        ? service.packages.find((p) => p.id === packageId && p.active)
        : null;
    // Resolve package by name (legacy selectedOption)
    if (!pkg && input.selectedOption) {
        pkg = service.packages.find((p) => p.name === input.selectedOption && p.active) || null;
    }
    if (!pkg) {
        pkg = service.packages.filter((p) => p.active).sort((a, b) => a.sortOrder - b.sortOrder)[0] || null;
    }
    if (!pkg)
        throw new Error(`No package for service ${serviceId}`);
    const addonIds = new Set(input.addonIds || []);
    // Resolve addon titles → ids
    for (const title of input.selectedAddons || []) {
        const found = service.addons.find((a) => a.title === title && a.active);
        if (found)
            addonIds.add(found.id);
    }
    let addonsTotal = 0;
    const resolvedAddonIds = [];
    for (const id of addonIds) {
        const addon = service.addons.find((a) => a.id === id && a.active);
        if (!addon)
            throw new Error(`Invalid addon ${id} for service ${serviceId}`);
        if (addon.serviceId !== service.id)
            throw new Error(`Addon ${id} does not belong to service`);
        addonsTotal += addon.priceSAR;
        resolvedAddonIds.push(id);
    }
    const unit = pkg.priceSAR + addonsTotal;
    return {
        lineType: 'service',
        serviceId: service.id,
        packageId: pkg.id,
        bundleId: null,
        addonIds: resolvedAddonIds,
        quantity: qty,
        serverUnitPriceSAR: unit,
        lineTotalSAR: unit * qty,
        calculator: null,
        serviceTitle: service.title,
        image: service.image,
    };
}
async function priceBundleLine(input) {
    const qty = Math.max(1, input.quantity || 1);
    let bundle = input.bundleId
        ? await prisma_1.prisma.bundle.findFirst({ where: { id: input.bundleId, active: true } })
        : null;
    // Legacy: serviceId like bundle_${title}
    if (!bundle && input.serviceId?.startsWith('bundle_')) {
        const title = input.serviceId.replace(/^bundle_/, '');
        bundle = await prisma_1.prisma.bundle.findFirst({ where: { title, active: true } });
    }
    if (!bundle && input.serviceTitle) {
        bundle = await prisma_1.prisma.bundle.findFirst({ where: { title: input.serviceTitle, active: true } });
    }
    if (!bundle)
        throw new Error('Bundle not found');
    return {
        lineType: 'bundle',
        serviceId: null,
        packageId: null,
        bundleId: bundle.id,
        addonIds: [],
        quantity: qty,
        serverUnitPriceSAR: bundle.priceSAR,
        lineTotalSAR: bundle.priceSAR * qty,
        calculator: null,
        serviceTitle: bundle.title,
        image: bundle.image,
    };
}
async function priceLine(input) {
    const isBundle = !!input.bundleId ||
        input.serviceId?.startsWith('bundle_') ||
        input.selectedOption === 'باقة مجمعة شاملة';
    if (isBundle)
        return priceBundleLine(input);
    return priceServiceLine(input);
}
async function applyCoupon(code, subtotalSAR) {
    if (!code) {
        return { couponCode: null, discountPercentage: 0, discountSAR: 0, totalSAR: subtotalSAR };
    }
    const coupon = await prisma_1.prisma.coupon.findFirst({
        where: { code: code.trim().toUpperCase(), active: true },
    });
    if (!coupon)
        throw new Error('Invalid coupon');
    if (coupon.expiresAt && coupon.expiresAt < new Date())
        throw new Error('Coupon expired');
    if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
        throw new Error('Coupon usage limit reached');
    }
    const discountSAR = Math.round((subtotalSAR * coupon.discountPercentage) / 100);
    return {
        couponCode: coupon.code,
        discountPercentage: coupon.discountPercentage,
        discountSAR,
        totalSAR: Math.max(0, subtotalSAR - discountSAR),
    };
}
