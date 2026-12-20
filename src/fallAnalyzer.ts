export default class FallAnalyzer
{
    time = 0
    falling = false
    onLandStop = () => {}
    canPush = false

    thresh: number
    readonly samplesToFall: number
    fallingSamples = 0
    readonly allowance: number
    currentAllowance: number

    constructor(thresh: number, samplesToFall: number, allowance: number)
    {
        this.thresh = thresh
        this.samplesToFall = samplesToFall
        this.allowance = allowance
        this.currentAllowance = allowance
    }

    push(data: DeviceMotionEventAcceleration, interval: number)
    {
        if (!this.canPush) {return}
        if (data.x === null) {return}
        const mag = Math.hypot(...Object.values(data))
        if (mag < this.thresh) {
            this.time += interval > 1 ? interval / 1000 : interval
            this.fallingSamples += 1
        }

        if (!this.falling && mag > this.thresh) {
            this.fallingSamples = 0
        }

        if (this.fallingSamples >= this.samplesToFall) {
            this.falling = true
        }

        if (this.falling && mag > this.thresh && this.currentAllowance <= 0) {
            this.canPush = false
            this.onLandStop()
        } else if (this.falling && mag > this.thresh) {
            this.currentAllowance -= 1
        }
    }

    start()
    {
        this.reset()
    }

    reset()
    {
        this.time = 0
        this.falling = false
        this.fallingSamples = 0
        this.currentAllowance = this.allowance
        this.canPush = true
    }

    getHeight()
    {
        return (9.81 * (this.time/2) ** 2)/2
    }
}